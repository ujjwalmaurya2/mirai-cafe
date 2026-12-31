import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Search,
  ChevronDown,
  Clock,
  Check,
  ShoppingBag,
  Sparkles,
  Plus,
  Minus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import { CustomiseModal } from './CustomiseModal';
import { CartDrawer } from './CartDrawer';
import type { Product, ProductCategory } from '../types';

type MobileCat = 'all' | 'bestsellers' | ProductCategory;

export const MobileOrderView: React.FC = () => {
  const { state, selectCustomerLocation, updateCartQty } = useMirai();
  const [searchParams] = useSearchParams();
  const initialCat = (searchParams.get('cat') as MobileCat) || 'all';

  const [category, setCategory] = useState<MobileCat>(initialCat);
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [pickerOpen, setPickerOpen] = useState(!state.customer.locationSelected);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const param = searchParams.get('cat') as MobileCat | null;
    if (param) setCategory(param);
  }, [searchParams]);

  const activeLocation = state.locations.find((l) => l.id === state.customer.assignedLocationId);
  const cartCount = state.cart.reduce((s, i) => s + i.quantity, 0);
  const cartSubtotal = state.cart.reduce((s, i) => s + i.unitFinalPrice * i.quantity, 0);

  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      if (category === 'bestsellers' && !p.bestseller && !p.featured) return false;
      if (category !== 'all' && category !== 'bestsellers' && p.category !== category) return false;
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

  const cartQtyFor = (productId: string) =>
    state.cart
      .filter((c) => c.productId === productId)
      .reduce((sum, c) => sum + c.quantity, 0);

  const firstCartItemFor = (productId: string) =>
    state.cart.find((c) => c.productId === productId);

  return (
    <div className="md:hidden bg-[#FBFAF6] pb-24">
      {/* Compact abCoffee-style Store Pickup Strip */}
      <div className="px-4 pt-3 pb-2">
        <button
          onClick={() => setPickerOpen(true)}
          className="w-full bg-white border border-[#E6E2D6] rounded-2xl p-3 flex items-center justify-between gap-2.5 text-left active:scale-[0.99] transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#3656A1] text-[#F1E6AD] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-extrabold text-[#3656A1]">PICKUP KIOSK</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-semibold text-emerald-700">~6 min</span>
              </div>
              <p className="font-display font-bold text-xs text-[#1A1918] truncate">
                {activeLocation?.name ?? 'Select office kiosk'}
              </p>
            </div>
          </div>
          <span className="shrink-0 bg-[#F1E6AD] text-[#1A1918] text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-0.5">
            Change <ChevronDown className="w-3 h-3" />
          </span>
        </button>
      </div>

      {/* Rewards micro-banner */}
      {state.customer.loyaltyRewardsAvailable > 0 && (
        <div className="px-4 pb-2">
          <div className="bg-[#F1E6AD] rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-[#1A1918]">
            <Sparkles className="w-3.5 h-3.5 text-[#3656A1] shrink-0" />
            <span>Free 10th coffee unlocked — redeem inside cart!</span>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="px-4 py-1.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Spanish Latte, Biscoff, Fatayer…"
            className="w-full bg-white border border-[#E6E2D6] rounded-2xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#3656A1]"
          />
        </div>
      </div>

      {/* Sticky Category Tabs (abCoffee pill tabs) */}
      <div className="sticky top-[68px] z-20 bg-[#FBFAF6] border-b border-[#E6E2D6] px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'all', label: 'All Menu' },
            { id: 'bestsellers', label: 'Bestsellers' },
            { id: 'chilled', label: 'Chilled 500ml' },
            { id: 'hot', label: 'Hot 250ml' },
            { id: 'bakes', label: 'Bakes' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategory(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
              category === tab.id
                ? 'bg-[#3656A1] text-white border-[#3656A1]'
                : 'bg-white text-[#1A1918] border-[#E6E2D6]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Count line */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between text-[11px] font-semibold text-[#5C5852]">
        <span>{filteredProducts.length} items available</span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-[#3656A1]" /> Freshly ground
        </span>
      </div>

      {/* abCoffee-style Compact Horizontal Menu List */}
      <div className="px-4 space-y-3">
        {filteredProducts.map((prod) => {
          const unavailableHere =
            !prod.available ||
            prod.unavailableLocationIds?.includes(state.customer.assignedLocationId);
          const qtyInCart = cartQtyFor(prod.id);
          const firstItem = firstCartItemFor(prod.id);

          return (
            <div
              key={prod.id}
              onClick={() => !unavailableHere && setSelectedProduct(prod)}
              className={`bg-white border border-[#E6E2D6] rounded-2xl p-3 flex gap-3 ${
                unavailableHere ? 'opacity-60' : 'cursor-pointer active:scale-[0.99] transition'
              }`}
            >
              {/* Square app thumbnail */}
              <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-[#F7F1D4] shrink-0">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className={`w-full h-full object-cover ${unavailableHere ? 'grayscale' : ''}`}
                />
                {prod.bestseller && !unavailableHere && (
                  <span className="absolute top-1.5 left-1.5 bg-[#F1E6AD] text-[#1A1918] text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                    TOP
                  </span>
                )}
              </div>

              {/* Right info + ADD stepper */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-sm text-[#1A1918] leading-snug line-clamp-1">
                      {prod.name}
                    </h3>
                  </div>
                  {prod.volume && (
                    <span className="inline-block text-[10px] font-semibold text-[#5C5852] mt-0.5">
                      {prod.volume}
                    </span>
                  )}
                  <p className="text-[11px] text-[#5C5852] line-clamp-2 mt-0.5 leading-snug">
                    {prod.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="font-display font-extrabold text-[15px] text-[#1A1918] tabular-nums">
                    ₹{prod.price}
                  </span>

                  {unavailableHere ? (
                    <span className="text-[10px] font-bold bg-[#E6E2D6] text-[#5C5852] px-3 py-1 rounded-full">
                      Sold out
                    </span>
                  ) : qtyInCart > 0 && firstItem ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-2 bg-[#3656A1] text-white rounded-full px-1.5 py-1"
                    >
                      <button
                        onClick={() => updateCartQty(firstItem.cartItemId, -1)}
                        className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center"
                        aria-label="Remove one"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-extrabold tabular-nums min-w-[14px] text-center">
                        {qtyInCart}
                      </span>
                      <button
                        onClick={() => setSelectedProduct(prod)}
                        className="w-6 h-6 rounded-full bg-[#F1E6AD] text-[#1A1918] flex items-center justify-center"
                        aria-label="Add another"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProduct(prod);
                      }}
                      className="bg-[#3656A1] hover:bg-[#2A4482] text-[#F1E6AD] font-display font-extrabold text-[11px] px-4 py-1.5 rounded-full inline-flex items-center gap-1 cursor-pointer"
                    >
                      ADD <Plus className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="bg-white border border-[#E6E2D6] rounded-2xl p-8 text-center">
            <p className="font-display font-bold text-sm text-[#1A1918]">No items match your search</p>
            <button
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-3 bg-[#3656A1] text-white text-xs font-bold px-4 py-2 rounded-full"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Floating Cart Bar pinned right above Bottom Nav */}
      {cartCount > 0 && (
        <div className="fixed bottom-[72px] left-3 right-3 z-30">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full bg-[#3656A1] text-white rounded-2xl px-4 py-3 shadow-xl border border-[#F1E6AD]/40 flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5 text-left">
              <span className="w-8 h-8 rounded-xl bg-[#F1E6AD] text-[#1A1918] flex items-center justify-center font-extrabold text-xs tabular-nums">
                {cartCount}
              </span>
              <div>
                <p className="text-xs font-extrabold leading-tight">
                  ₹{cartSubtotal} · Ready to brew
                </p>
                <p className="text-[10px] text-[#F1E6AD]">
                  Pickup at {activeLocation?.name.split('–')[0].trim()}
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold bg-white/15 px-3 py-1.5 rounded-full flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5" /> Checkout
            </span>
          </button>
        </div>
      )}

      {/* Bottom Sheet Office Picker */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#1A1918]/55 flex items-end justify-center"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="bg-[#FBFAF6] w-full rounded-t-3xl p-5 space-y-4 border-t border-[#E6E2D6] animate-fade-up safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#D5D0C3] mx-auto -mt-1 mb-1" />
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-extrabold text-lg text-[#1A1918]">
                  Choose your pickup kiosk
                </h2>
                <p className="text-xs text-[#5C5852]">Restricted corporate office locations</p>
              </div>
              <button
                onClick={() => setPickerOpen(false)}
                className="p-1.5 rounded-full bg-white border border-[#E6E2D6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {state.locations
                .filter((l) => l.active)
                .map((loc) => {
                  const isActive = loc.id === state.customer.assignedLocationId;
                  return (
                    <button
                      key={loc.id}
                      onClick={() => {
                        selectCustomerLocation(loc.id);
                        setPickerOpen(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-[#EBF0F9] border-[#3656A1]'
                          : 'bg-white border-[#E6E2D6]'
                      }`}
                    >
                      <div>
                        <p className="font-display font-bold text-sm text-[#1A1918]">{loc.name}</p>
                        <p className="text-[11px] text-[#5C5852] mt-0.5">
                          {loc.floor} · {loc.hours}
                        </p>
                      </div>
                      {isActive && (
                        <span className="w-6 h-6 rounded-full bg-[#3656A1] text-[#F1E6AD] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>

            <p className="text-[10px] text-[#5C5852] flex items-center gap-1.5 bg-[#F7F1D4] rounded-xl p-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3656A1] shrink-0" />
              Orders can only be picked up from your selected office kiosk.
            </p>
          </div>
        </div>
      )}

      <CustomiseModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
};
