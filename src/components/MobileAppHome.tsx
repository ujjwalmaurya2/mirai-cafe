import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  Snowflake,
  Coffee,
  Croissant,
  CreditCard,
  Gift,
  Plus,
  RotateCcw,
  ChevronRight,
  Sparkles,
  BellRing,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import { MiraiArrowheads } from './MiraiLogo';
import { CustomiseModal } from './CustomiseModal';
import type { Product } from '../types';

const PROMO_BANNERS = [
  {
    id: 'offer-daily',
    badge: 'OFFER OF THE DAY',
    title: 'Mirai Monthly Pass',
    subtitle: '20 handcrafted coffees for ₹2,300 · Save ₹200 instantly',
    cta: 'View Pass',
    to: '/account#passes',
    bg: 'bg-[#3656A1] text-white',
    ctaStyle: 'bg-[#F1E6AD] text-[#1A1918]',
    image: './images/hero-lineup.jpg',
  },
  {
    id: 'offer-spanish',
    badge: 'CROWD FAVOURITE',
    title: 'Spanish Iced Latte',
    subtitle: '18g Chikmagalur espresso swirled with chilled condensed milk',
    cta: 'Order Now',
    to: '/order',
    bg: 'bg-[#1A1918] text-white',
    ctaStyle: 'bg-[#F1E6AD] text-[#1A1918]',
    image: './images/iced-latte.jpg',
  },
  {
    id: 'offer-orange',
    badge: 'SUMMER PICK',
    title: 'Orange Tonic Espresso',
    subtitle: 'Fresh citrus sparkle meets bold single-origin espresso',
    cta: 'Try Today',
    to: '/order?cat=chilled',
    bg: 'bg-[#F1E6AD] text-[#1A1918]',
    ctaStyle: 'bg-[#3656A1] text-white',
    image: './images/drink-orange-tonic.jpg',
  },
];

const QUICK_CATEGORIES = [
  { label: 'Bestsellers', icon: Flame, to: '/order?cat=bestsellers', tint: 'bg-[#F1E6AD] text-[#1A1918]' },
  { label: 'Chilled', icon: Snowflake, to: '/order?cat=chilled', tint: 'bg-[#EBF0F9] text-[#3656A1]' },
  { label: 'Hot Brews', icon: Coffee, to: '/order?cat=hot', tint: 'bg-[#F7F1D4] text-[#1A1918]' },
  { label: 'Bakes', icon: Croissant, to: '/order?cat=bakes', tint: 'bg-[#EBF0F9] text-[#3656A1]' },
  { label: 'Passes', icon: CreditCard, to: '/account#passes', tint: 'bg-[#3656A1] text-[#F1E6AD]' },
  { label: 'Rewards', icon: Gift, to: '/account', tint: 'bg-[#F1E6AD] text-[#3656A1]' },
];

export const MobileAppHome: React.FC = () => {
  const { state, addToCart } = useMirai();
  const navigate = useNavigate();
  const [bannerIdx, setBannerIdx] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBannerIdx((i) => (i + 1) % PROMO_BANNERS.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, []);

  const firstName = state.customer.name.split(' ')[0];
  const pass = state.customer.subscription;
  const activeOrder = state.orders.find(
    (o) =>
      o.customerId === state.customer.id &&
      o.status !== 'completed' &&
      o.status !== 'cancelled'
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Quick reorder picks from customer's past orders (fallback to featured)
  const pastProductIds = Array.from(
    new Set(
      state.orders
        .filter((o) => o.customerId === state.customer.id)
        .flatMap((o) => o.items.map((i) => i.productId))
    )
  );
  const reorderProducts = (
    pastProductIds.length
      ? pastProductIds
          .map((id) => state.products.find((p) => p.id === id))
          .filter(Boolean) as Product[]
      : state.products.filter((p) => p.bestseller)
  ).slice(0, 3);

  // Fill to at least 2 items for a nice horizontal feel
  if (reorderProducts.length < 2) {
    for (const p of state.products) {
      if (!reorderProducts.find((x) => x.id === p.id)) {
        reorderProducts.push(p);
      }
      if (reorderProducts.length >= 3) break;
    }
  }

  const bestsellers = state.products.filter((p) => p.bestseller || p.featured).slice(0, 6);

  const quickAdd = (prod: Product) => {
    addToCart(
      prod,
      {
        size: 'Regular',
        milk: prod.hasMilkOption ? state.customer.savedPreferences.milk : 'None',
        sugar: prod.hasSugarOption ? state.customer.savedPreferences.sugar : 'Regular',
        extraShots: 0,
        addOnIds: [],
      },
      1
    );
  };

  return (
    <div className="md:hidden bg-[#FBFAF6] pb-8 space-y-5">
      {/* 1. Greeting + Live Order or Loyalty Pill */}
      <div className="px-4 pt-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#5C5852]">{greeting}, {firstName}</p>
          <h1 className="font-display font-extrabold text-[22px] text-[#1A1918] tracking-[-0.02em] leading-tight">
            What are we brewing?
          </h1>
        </div>
        <Link
          to="/account"
          className="shrink-0 bg-[#F1E6AD] border border-[#E0D28B] rounded-2xl px-3 py-1.5 flex items-center gap-1.5"
        >
          <Gift className="w-4 h-4 text-[#3656A1]" />
          <div className="leading-none">
            <p className="text-[11px] font-extrabold text-[#1A1918] tabular-nums">
              {state.customer.loyaltyStamps}/10
            </p>
            <p className="text-[9px] font-bold text-[#3656A1]">
              {state.customer.loyaltyRewardsAvailable > 0 ? '1 FREE' : 'STAMPS'}
            </p>
          </div>
        </Link>
      </div>

      {/* Live Active Order Banner (if any) */}
      {activeOrder && (
        <div className="px-4">
          <Link
            to={`/track/${activeOrder.id}`}
            className={`rounded-2xl p-3.5 flex items-center justify-between gap-3 border shadow-xs ${
              activeOrder.status === 'ready'
                ? 'bg-[#3656A1] text-white border-[#3656A1]'
                : 'bg-[#EBF0F9] text-[#1A1918] border-[#3656A1]/25'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  activeOrder.status === 'ready' ? 'bg-[#F1E6AD] text-[#1A1918]' : 'bg-[#3656A1] text-[#F1E6AD]'
                }`}
              >
                {activeOrder.status === 'ready' ? (
                  <BellRing className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">
                  {activeOrder.status === 'ready'
                    ? 'Your coffee is ready! Pick it up'
                    : `Order ${activeOrder.orderNumber} · ${activeOrder.status}`}
                </p>
                <p className={`text-[11px] truncate ${activeOrder.status === 'ready' ? 'text-[#F1E6AD]' : 'text-[#5C5852]'}`}>
                  Pickup: {activeOrder.scheduledPickupTime}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0 opacity-80" />
          </Link>
        </div>
      )}

      {/* 2. abCoffee-style Promo Banner Carousel */}
      <div className="px-4">
        <div className="relative rounded-3xl overflow-hidden border-[3px] border-[#F1E6AD] shadow-sm h-[168px]">
          {PROMO_BANNERS.map((b, idx) => (
            <div
              key={b.id}
              onClick={() => navigate(b.to)}
              className={`absolute inset-0 flex items-center justify-between p-4 cursor-pointer transition-opacity duration-500 ${
                b.bg
              } ${idx === bannerIdx ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'}`}
            >
              <div className="flex-1 pr-3 flex flex-col justify-between h-full">
                <div>
                  <span className="inline-block text-[9px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs">
                    {b.badge}
                  </span>
                  <h2 className="font-display font-extrabold text-[19px] leading-tight mt-2">
                    {b.title}
                  </h2>
                  <p className="text-[11px] opacity-85 mt-1 leading-snug line-clamp-2">
                    {b.subtitle}
                  </p>
                </div>
                <span className={`self-start text-[11px] font-extrabold px-3.5 py-1.5 rounded-full inline-flex items-center gap-1 ${b.ctaStyle}`}>
                  {b.cta} <ArrowRight className="w-3 h-3" />
                </span>
              </div>
              <div className="w-[104px] h-[126px] rounded-2xl overflow-hidden shrink-0 border-2 border-white/30">
                <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
              </div>
            </div>
          ))}
          {/* Dots */}
          <div className="absolute bottom-2.5 right-3.5 z-20 flex items-center gap-1">
            {PROMO_BANNERS.map((b, idx) => (
              <button
                key={b.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setBannerIdx(idx);
                }}
                aria-label={`Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === bannerIdx ? 'w-4 bg-[#F1E6AD]' : 'w-1.5 bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3. Category Quick-Grid (abCoffee circular/squircle launcher) */}
      <div className="px-4">
        <div className="grid grid-cols-3 gap-2.5">
          {QUICK_CATEGORIES.map(({ label, icon: Icon, to, tint }) => (
            <Link
              key={label}
              to={to}
              className="bg-white border border-[#E6E2D6] rounded-2xl p-3 flex flex-col items-center gap-2 active:scale-95 transition"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tint}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-[#1A1918]">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* 4. Quick Reorder Widget (1-Tap Order Ahead) */}
      <section>
        <div className="px-4 flex items-center justify-between mb-2.5">
          <h2 className="font-display font-extrabold text-base text-[#1A1918] flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4 text-[#3656A1]" /> Quick Reorder
          </h2>
          <Link to="/account" className="text-[11px] font-bold text-[#3656A1]">
            Past orders
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">
          {reorderProducts.map((prod) => (
            <div
              key={prod.id}
              className="w-[230px] shrink-0 bg-white border border-[#E6E2D6] rounded-2xl p-2.5 flex items-center gap-2.5"
            >
              <img
                src={prod.image}
                alt={prod.name}
                className="w-14 h-14 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-xs text-[#1A1918] truncate">
                  {prod.name}
                </p>
                <p className="text-[11px] text-[#5C5852] tabular-nums mt-0.5">₹{prod.price}</p>
                <button
                  onClick={() => quickAdd(prod)}
                  className="mt-1 bg-[#EBF0F9] hover:bg-[#3656A1] hover:text-white text-[#3656A1] text-[10px] font-extrabold px-2.5 py-1 rounded-full inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> ADD
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Horizontal Bestsellers Carousel */}
      <section>
        <div className="px-4 flex items-center justify-between mb-2.5">
          <h2 className="font-display font-extrabold text-base text-[#1A1918]">
            Bestsellers at Your Kiosk
          </h2>
          <Link to="/order" className="text-[11px] font-bold text-[#3656A1] flex items-center gap-0.5">
            Full menu <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar px-4 pb-1">
          {bestsellers.map((prod) => (
            <div
              key={prod.id}
              onClick={() => setSelectedProduct(prod)}
              className="w-[162px] shrink-0 bg-white border border-[#E6E2D6] rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer active:scale-[0.98] transition"
            >
              <div>
                <div className="relative h-[126px] bg-[#F7F1D4]">
                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                  {prod.volume && (
                    <span className="absolute bottom-2 left-2 bg-[#1A1918]/75 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                      {prod.volume}
                    </span>
                  )}
                </div>
                <div className="p-2.5 pb-1">
                  <h3 className="font-display font-bold text-xs text-[#1A1918] leading-snug line-clamp-2 min-h-[32px]">
                    {prod.name}
                  </h3>
                </div>
              </div>
              <div className="px-2.5 pb-2.5 flex items-center justify-between">
                <span className="font-display font-extrabold text-sm text-[#1A1918] tabular-nums">
                  ₹{prod.price}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedProduct(prod);
                  }}
                  className="bg-[#3656A1] text-[#F1E6AD] text-[10px] font-extrabold px-3 py-1 rounded-full cursor-pointer"
                >
                  ADD
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Digital Subscription Pass + Loyalty Wallet Card (absub style) */}
      <div className="px-4">
        <div className="relative bg-[#3656A1] text-white rounded-3xl p-4 overflow-hidden">
          <MiraiArrowheads
            className="absolute -right-8 -bottom-8 w-36 h-36 opacity-10 pointer-events-none"
            color="#F1E6AD"
          />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F1E6AD]">
                <Sparkles className="w-3 h-3" /> MIRAI COFFEE PASS
              </span>
              <h3 className="font-display font-extrabold text-lg leading-tight mt-0.5">
                {pass ? pass.planName : 'Save ₹200 / Month'}
              </h3>
              <p className="text-[11px] text-white/80 mt-1 tabular-nums">
                {pass
                  ? `${pass.consumedDrinks} of ${pass.totalDrinks} consumed · ${pass.remainingDrinks} cups left`
                  : '20 coffees for ₹2,300 · Skip payment every morning'}
              </p>
            </div>
            <Link
              to="/account#passes"
              className="shrink-0 bg-[#F1E6AD] text-[#1A1918] text-[11px] font-extrabold px-3 py-1.5 rounded-full"
            >
              {pass ? 'Manage' : 'Activate'}
            </Link>
          </div>

          {pass && (
            <div className="relative z-10 mt-3 w-full h-2 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-[#F1E6AD] rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (pass.consumedDrinks / pass.totalDrinks) * 100)}%` }}
              />
            </div>
          )}

          {/* Mini Loyalty Stamp Bar */}
          <div className="relative z-10 mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 10 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center ${
                    idx === 9
                      ? state.customer.loyaltyRewardsAvailable > 0
                        ? 'bg-[#F1E6AD] text-[#1A1918]'
                        : 'border border-dashed border-[#F1E6AD]/70 text-[#F1E6AD]'
                      : idx < state.customer.loyaltyStamps
                        ? 'bg-[#F1E6AD] text-[#3656A1]'
                        : 'bg-white/15'
                  }`}
                >
                  {idx === 9 ? '★' : ''}
                </span>
              ))}
            </div>
            <Link to="/account" className="text-[10px] font-bold text-[#F1E6AD] whitespace-nowrap">
              {state.customer.loyaltyRewardsAvailable > 0 ? 'Free cup ready →' : 'View card →'}
            </Link>
          </div>
        </div>
      </div>

      {/* 7. Compact abCoffee-style Kiosk Highlight */}
      <div className="px-4">
        <div className="bg-white border border-[#E6E2D6] rounded-3xl overflow-hidden flex items-center">
          <img
            src="./images/kiosk-hero.jpg"
            alt="Mirai Cafe workplace kiosk"
            className="w-28 h-24 object-cover shrink-0"
          />
          <div className="p-3 min-w-0">
            <p className="text-[10px] font-bold text-[#3656A1]">FRESH · ZERO QUEUES</p>
            <h3 className="font-display font-bold text-sm text-[#1A1918] leading-snug">
              18g Single-Origin Beans
            </h3>
            <p className="text-[11px] text-[#5C5852] mt-0.5 leading-snug">
              Freshly ground per cup right inside your office lobby.
            </p>
          </div>
        </div>
      </div>

      {/* 8. Quick Explore List Rows */}
      <section className="px-4">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="font-display font-extrabold text-base text-[#1A1918]">
            Fresh Bakes & Daily Drivers
          </h2>
          <Link to="/order" className="text-[11px] font-bold text-[#3656A1]">
            See all
          </Link>
        </div>
        <div className="space-y-2.5">
          {state.products
            .filter((p) => p.category === 'bakes')
            .slice(0, 3)
            .map((prod) => (
              <div
                key={prod.id}
                onClick={() => setSelectedProduct(prod)}
                className="bg-white border border-[#E6E2D6] rounded-2xl p-2.5 flex items-center gap-3 cursor-pointer"
              >
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-xs text-[#1A1918] truncate">
                    {prod.name}
                  </h3>
                  <p className="text-[11px] text-[#5C5852] line-clamp-1 mt-0.5">
                    {prod.description}
                  </p>
                  <p className="font-display font-extrabold text-sm text-[#3656A1] tabular-nums mt-1">
                    ₹{prod.price}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedProduct(prod);
                  }}
                  className="bg-[#F1E6AD] text-[#1A1918] text-[11px] font-extrabold px-3.5 py-2 rounded-full shrink-0 cursor-pointer"
                >
                  ADD
                </button>
              </div>
            ))}
        </div>
      </section>

      {/* Subtle brand sign-off (compact for app feel) */}
      <div className="px-4 pt-2 pb-1 text-center">
        <p className="font-display font-bold text-xs text-[#3656A1]">
          good vibes, great sips.
        </p>
        <p className="text-[10px] text-[#5C5852] mt-0.5">
          Mirai Cafe · Life’s too short for bad coffee.
        </p>
      </div>

      <CustomiseModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};
