import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Search,
  Plus,
  ShieldCheck,
  Building2,
  Clock,
  Check,
  ShoppingBag,
  Sparkles,
  ArrowLeftRight,
} from 'lucide-react';
import { MiraiArrowheads } from '../components/MiraiLogo';
import { useMirai } from '../store/MiraiContext';
import { CustomiseModal } from '../components/CustomiseModal';
import { CartDrawer } from '../components/CartDrawer';
import { MobileOrderView } from '../components/MobileOrderView';
import type { Product, ProductCategory } from '../types';

export const OrderPage: React.FC = () => {
  const { state, selectCustomerLocation } = useMirai();
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [locationModalOpen, setLocationModalOpen] = useState(!state.customer.locationSelected);
  const [cartOpen, setCartOpen] = useState(false);

  const activeLocation = state.locations.find((l) => l.id === state.customer.assignedLocationId);
  const cartCount = state.cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = state.cart.reduce((s, i) => s + i.unitFinalPrice * i.quantity, 0);

  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [state.products, category, query]);

  return (
    <>
      {/* Mobile-only abCoffee-inspired Menu / Order app screen */}
      <MobileOrderView />

      {/* Desktop order page (unchanged) */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Interactive Workplace Kiosk Switcher */}
      <section className="rounded-3xl overflow-hidden border border-[#E6E2D6] bg-white shadow-[0_10px_30px_rgba(26,25,24,0.06)] mb-7">
        {/* Top Active Kiosk Banner */}
        <div className="relative bg-[#3656A1] text-[#FBFAF6] px-5 py-5 sm:px-6 sm:py-6 overflow-hidden">
          <MiraiArrowheads
            className="absolute -right-8 -top-8 w-36 h-36 opacity-[0.09] pointer-events-none"
            color="#F1E6AD"
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#F1E6AD] flex items-center justify-center shrink-0 shadow-sm">
                <Building2 className="w-6 h-6 text-[#1A1918]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/15 text-[#F1E6AD] px-2.5 py-0.5 rounded-full border border-white/15">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Ordering Live
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/80">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F1E6AD]" /> Workplace Only
                  </span>
                </div>
                <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight mt-1.5">
                  {activeLocation ? activeLocation.name : 'Select your office kiosk'}
                </h1>
                {activeLocation && (
                  <p className="text-xs text-white/85 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#F1E6AD]" /> {activeLocation.floor}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#F1E6AD]" /> {activeLocation.hours}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setLocationModalOpen(true)}
              className="self-start sm:self-center inline-flex items-center gap-2 bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918] font-display font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full shadow-sm transition cursor-pointer shrink-0"
            >
              <ArrowLeftRight className="w-4 h-4" />
              All Offices
            </button>
          </div>
        </div>

        {/* Inline One-Tap Office Selector Cards */}
        <div className="p-4 sm:p-5 bg-[#FBFAF6]/75">
          <div className="flex items-center justify-between mb-3 px-0.5">
            <p className="text-xs font-bold text-[#1A1918] flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#3656A1]" />
              Switch your office kiosk in one tap
            </p>
            <span className="hidden sm:inline text-[11px] font-medium text-[#5C5852]">
              {state.locations.filter((l) => l.active).length} active corporate kiosks
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {state.locations
              .filter((l) => l.active)
              .map((loc) => {
                const isActive = loc.id === state.customer.assignedLocationId;
                const [shortName, parkName] = loc.name.split('–').map((s) => s.trim());
                const liveInQueue = state.orders.filter(
                  (o) =>
                    o.locationId === loc.id &&
                    o.status !== 'completed' &&
                    o.status !== 'cancelled'
                ).length;

                return (
                  <button
                    key={loc.id}
                    onClick={() => {
                      if (!isActive) selectCustomerLocation(loc.id);
                    }}
                    className={`group text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer flex items-start justify-between gap-2.5 ${
                      isActive
                        ? 'bg-[#EBF0F9] border-[#3656A1] shadow-[0_4px_14px_rgba(54,86,161,0.14)]'
                        : 'bg-white border-[#E6E2D6] hover:border-[#3656A1]/60 hover:bg-[#FBFAF6] hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-display font-extrabold text-sm truncate ${
                            isActive ? 'text-[#3656A1]' : 'text-[#1A1918]'
                          }`}
                        >
                          {shortName}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full tabular-nums shrink-0 ${
                            isActive
                              ? 'bg-[#3656A1] text-[#F1E6AD]'
                              : 'bg-[#F7F1D4] text-[#1A1918]'
                          }`}
                        >
                          {liveInQueue} live
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5C5852] mt-0.5 truncate">
                        {parkName || loc.building}
                      </p>
                      <p className="text-[11px] text-[#5C5852] truncate">{loc.floor}</p>
                    </div>

                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition ${
                        isActive
                          ? 'bg-[#3656A1] border-[#3656A1] text-[#F1E6AD]'
                          : 'bg-[#FBFAF6] border-[#D1CCC0] text-transparent group-hover:border-[#3656A1]/50'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      </section>

      {/* Rewards strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
        {state.customer.loyaltyRewardsAvailable > 0 && (
          <div className="bg-[#F1E6AD] border border-[#E0D28B] rounded-2xl px-4 py-3 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#3656A1] shrink-0" />
            <p className="text-xs sm:text-sm font-semibold text-[#1A1918]">
              Congratulations! Your next coffee is on us — apply at checkout.
            </p>
          </div>
        )}
        {state.customer.subscription && (
          <div className="bg-white border border-[#E6E2D6] rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#1A1918]">
              <strong className="font-bold text-[#3656A1]">
                {state.customer.subscription.planName}:
              </strong>{' '}
              {state.customer.subscription.remainingDrinks > 0
                ? `${state.customer.subscription.remainingDrinks} of ${state.customer.subscription.totalDrinks} coffees left`
                : 'Pass exhausted — renew anytime'}
            </p>
          </div>
        )}
      </div>

      {/* Search + Category Filter */}
      <div className="flex flex-col md:flex-row gap-3 mb-7">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5C5852] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spanish Latte, Biscoff, Fatayer…"
            className="w-full bg-white border border-[#E6E2D6] rounded-full pl-11 pr-4 py-2.5 text-sm focus:border-[#3656A1] outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'all', label: 'All Menu' },
              { id: 'chilled', label: 'Chilled (500 ml)' },
              { id: 'hot', label: 'Hot (250 ml)' },
              { id: 'bakes', label: 'Bakes & Bites' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                category === cat.id
                  ? 'bg-[#3656A1] text-white border-[#3656A1]'
                  : 'bg-white text-[#1A1918] border-[#E6E2D6] hover:border-[#3656A1]/50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6E2D6] rounded-3xl p-12 text-center">
          <p className="font-display font-bold text-lg text-[#1A1918]">No matching items found</p>
          <p className="text-sm text-[#5C5852] mt-1">Try another drink name or reset the category filter.</p>
          <button
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-4 bg-[#3656A1] text-white text-sm font-semibold px-5 py-2.5 rounded-full cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((prod) => {
            const unavailableHere =
              !prod.available ||
              prod.unavailableLocationIds?.includes(state.customer.assignedLocationId);

            return (
              <div
                key={prod.id}
                className="bg-white border border-[#E6E2D6] rounded-3xl overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[#F7F1D4]/60 overflow-hidden">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                        unavailableHere ? 'grayscale opacity-60' : ''
                      }`}
                    />
                    {prod.bestseller && !unavailableHere && (
                      <span className="absolute top-3 left-3 bg-[#F1E6AD] text-[#1A1918] text-[11px] font-bold px-2.5 py-1 rounded-full">
                        Bestseller
                      </span>
                    )}
                    {unavailableHere && (
                      <span className="absolute top-3 left-3 bg-[#1A1918] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                        Sold Out
                      </span>
                    )}
                    {prod.volume && (
                      <span className="absolute bottom-2.5 right-2.5 bg-[#1A1918]/75 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                        {prod.volume}
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-display font-bold text-base text-[#1A1918] leading-snug">
                        {prod.name}
                      </h2>
                      <span className="font-display font-extrabold text-base text-[#3656A1] tabular-nums shrink-0">
                        ₹{prod.price}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C5852] mt-1.5 leading-relaxed line-clamp-2">
                      {prod.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    disabled={unavailableHere}
                    onClick={() => setSelectedProduct(prod)}
                    className={`w-full py-2.5 px-4 rounded-full font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      unavailableHere
                        ? 'bg-[#E6E2D6] text-[#5C5852] cursor-not-allowed'
                        : 'bg-[#3656A1] hover:bg-[#2A4482] text-white'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    {unavailableHere ? 'Unavailable at this kiosk' : 'Customise & Add'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Cart Bar on Mobile when cart has items */}
      {cartCount > 0 && (
        <div className="fixed bottom-18 md:bottom-6 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:max-w-md z-30">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full bg-[#1A1918] hover:bg-[#2a2826] text-white rounded-full px-5 py-3.5 shadow-2xl flex items-center justify-between transition cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold">
              <span className="bg-[#3656A1] text-white w-6 h-6 rounded-full flex items-center justify-center text-xs tabular-nums">
                {cartCount}
              </span>
              <ShoppingBag className="w-4 h-4 text-[#F1E6AD]" />
              View Order Cart
            </span>
            <span className="font-display font-extrabold text-sm text-[#F1E6AD] tabular-nums">
              ₹{cartSubtotal}
            </span>
          </button>
        </div>
      )}

      {/* Workplace Location Selector Modal */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#1A1918]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLocationModalOpen(false)}
        >
          <div
            className="bg-[#FBFAF6] rounded-3xl max-w-lg w-full p-6 border border-[#E6E2D6] shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-[#3656A1] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#F1E6AD]" />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-xl text-[#1A1918]">
                  Select your workplace kiosk
                </h2>
                <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
                  Mirai Cafe serves inside restricted corporate offices — no public maps or delivery. Your assigned office saves to your profile.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 mb-5">
              {state.locations
                .filter((l) => l.active)
                .map((loc) => {
                  const active = loc.id === state.customer.assignedLocationId;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => {
                        selectCustomerLocation(loc.id);
                        setLocationModalOpen(false);
                      }}
                      className={`w-full text-left p-4 rounded-2xl border flex items-center justify-between gap-3 transition cursor-pointer ${
                        active
                          ? 'bg-[#EBF0F9] border-[#3656A1]'
                          : 'bg-white border-[#E6E2D6] hover:border-[#3656A1]/50'
                      }`}
                    >
                      <div>
                        <p className="font-display font-bold text-sm text-[#1A1918]">{loc.name}</p>
                        <p className="text-xs text-[#5C5852] mt-0.5">
                          {loc.building} · {loc.floor}
                        </p>
                        <p className="text-[11px] text-[#5C5852] mt-0.5">{loc.hours}</p>
                      </div>
                      {active && (
                        <span className="w-7 h-7 rounded-full bg-[#3656A1] text-white flex items-center justify-center shrink-0">
                          <Check className="w-4 h-4" />
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>

            <div className="bg-[#F7F1D4]/75 rounded-2xl p-3 text-[11px] text-[#1A1918] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#3656A1] shrink-0" />
              <span>In production, switching corporate offices requires account verification or admin approval.</span>
            </div>
          </div>
        </div>
      )}

      <CustomiseModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </div>
    </>
  );
};
