import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Coffee,
  BellRing,
  Plus,
  Zap,
  Plug,
  ShieldCheck,
  Clock,
  Quote,
  ArrowRight,
  Gift,
  CreditCard,
} from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import { FEEDBACK_HIGHLIGHTS } from '../data/seedData';
import { MiraiArrowheads } from '../components/MiraiLogo';
import { CustomiseModal } from '../components/CustomiseModal';
import { MobileAppHome } from '../components/MobileAppHome';
import type { Product } from '../types';

type MenuTab = 'featured' | 'chilled' | 'hot' | 'bakes';

const HERO_SLIDES = [
  { src: './images/hero-lineup.jpg', label: 'Signature Chilled Lineup', alt: 'Four signature Mirai Cafe chilled coffees on a wooden counter' },
  { src: './images/drink-orange-tonic.jpg', label: 'Orange Tonic Espresso', alt: 'Layered Orange Tonic Espresso with citrus sparkle' },
  { src: './images/drink-spanish-latte.jpg', label: 'Hot Spanish Latte', alt: 'Velvety hot Spanish Latte with rosetta latte art' },
  { src: './images/iced-latte.jpg', label: 'Layered Iced Latte', alt: 'Mirai Cafe layered iced latte' },
  { src: './images/iced-trio.jpg', label: 'Chilled Latte Trio', alt: 'Trio of chilled Mirai Cafe lattes in sunlight' },
  { src: './images/hot-latte-art.jpg', label: 'Hazelnut & Biscoff Latte', alt: 'Freshly poured Mirai Cafe latte art beside grinder' },
  { src: './images/drink-cold-coffee.jpg', label: 'Iced Americano & Croissant', alt: 'Iced Americano, hazelnut latte and flaky butter croissant' },
  { src: './images/iced-mocha.jpg', label: 'Cold Mocha Latte', alt: 'Iced coffee with rich chocolate drizzle' },
];

export const HomePage: React.FC = () => {
  const { state } = useMirai();
  const [menuTab, setMenuTab] = useState<MenuTab>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const displayedProducts = useMemo(() => {
    if (menuTab === 'featured') return state.products.filter((p) => p.featured).slice(0, 6);
    return state.products.filter((p) => p.category === menuTab).slice(0, 6);
  }, [menuTab, state.products]);

  const currentLoc = state.locations.find((l) => l.id === state.customer.assignedLocationId);
  const pass = state.customer.subscription;

  return (
    <div>
      {/* Mobile-only abCoffee-inspired app Home */}
      <MobileAppHome />

      {/* Desktop website (unchanged) */}
      <div className="hidden md:block">
      {/* ── HERO SECTION ── */}
      <section className="relative bg-[#3656A1] text-[#FBFAF6] overflow-hidden">
        {/* Official double arrowhead motif backdrop */}
        <MiraiArrowheads
          className="absolute -right-24 -bottom-24 w-[420px] h-[420px] sm:w-[540px] sm:h-[540px] opacity-[0.07] pointer-events-none"
          color="#F1E6AD"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xs border border-white/15 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#F1E6AD]">
                <MapPin className="w-3.5 h-3.5" />
                <span>{currentLoc ? currentLoc.name : 'In-Office Specialty Coffee Kiosks'}</span>
              </div>

              <h1 className="font-display font-extrabold text-[42px] sm:text-[56px] lg:text-[64px] leading-[1.03] tracking-[-0.035em] text-white">
                Your Coffee.
                <br />
                Your Time.
                <br />
                Your Way.
              </h1>

              <p className="text-base sm:text-lg text-[#FBFAF6]/85 max-w-lg leading-relaxed">
                Freshly brewed coffee, made to order and ready when you are. Skip the queue and get back to what matters.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/order"
                  className="bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918] font-display font-bold text-sm sm:text-base px-7 py-3.5 rounded-full transition inline-flex items-center gap-2"
                >
                  Order Your Coffee
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#featured-menu"
                  className="bg-transparent hover:bg-white/10 border border-white/35 text-white font-display font-semibold text-sm sm:text-base px-6 py-3.5 rounded-full transition"
                >
                  Explore Our Menu
                </a>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#FBFAF6]/75">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F1E6AD]" /> 18g Chikmagalur beans
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F1E6AD]" /> Freshly ground per cup
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F1E6AD]" /> ~6 min pickup
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-[5px] border-[#F1E6AD] ring-1 ring-[#E0D28B]/60 bg-[#2A4482] aspect-[4/3]">
                {HERO_SLIDES.map((slide, idx) => {
                  const active = idx === slideIdx;
                  return (
                    <img
                      key={slide.src}
                      src={slide.src}
                      alt={slide.alt}
                      className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                        active ? 'opacity-100 scale-[1.03]' : 'opacity-0 scale-100 pointer-events-none'
                      }`}
                    />
                  );
                })}

                {/* Soft bottom vignette for pill readability */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1A1918]/45 to-transparent" />

                {/* Active drink label */}
                <div className="absolute top-3.5 right-3.5 bg-[#1A1918]/65 backdrop-blur-md text-[#F1E6AD] text-[11px] font-bold px-3 py-1.5 rounded-full border border-[#F1E6AD]/35">
                  {HERO_SLIDES[slideIdx].label}
                </div>

                {/* Clickable slide indicator dots */}
                <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5 z-10">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.src}
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`Show ${slide.label}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === slideIdx
                          ? 'w-5 bg-[#F1E6AD]'
                          : 'w-1.5 bg-white/55 hover:bg-white/90'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Clean floating badge grounded in real product */}
              <div className="hidden sm:flex items-center gap-3 bg-[#FBFAF6] text-[#1A1918] rounded-2xl px-4 py-3 shadow-xl border border-[#E6E2D6] absolute -bottom-5 -left-5 max-w-[260px]">
                <div className="w-11 h-11 rounded-xl bg-[#F1E6AD] flex items-center justify-center shrink-0">
                  <Coffee className="w-5 h-5 text-[#1A1918]" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm leading-tight">
                    good vibes, great sips.
                  </p>
                  <p className="text-xs text-[#5C5852] mt-0.5">
                    Zero shortcuts. Zero queues.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1A1918] tracking-[-0.03em]">
            From desk to first sip in three simple steps.
          </h2>
          <p className="text-[#5C5852] mt-3 text-base sm:text-lg">
            Designed around busy office mornings inside restricted corporate workplaces.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'Choose Your Location',
              desc: 'Select your workplace coffee kiosk inside your office building or tech park.',
              icon: MapPin,
            },
            {
              num: '02',
              title: 'Order Your Coffee',
              desc: 'Choose your favourite drink, customise milk, sugar or shots, and pay online.',
              icon: Coffee,
            },
            {
              num: '03',
              title: 'Pick Up & Enjoy',
              desc: 'Receive a live alert when your coffee is ready and collect it straight from the counter.',
              icon: BellRing,
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-white border border-[#E6E2D6] rounded-3xl p-7 flex flex-col justify-between gap-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-extrabold text-3xl text-[#3656A1] tabular-nums">
                    {step.num}
                  </span>
                  <div className="w-11 h-11 rounded-2xl bg-[#F7F1D4] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#1A1918]" />
                  </div>
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-[#1A1918]">{step.title}</h3>
                  <p className="text-sm text-[#5C5852] mt-2 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── FEATURED COFFEE MENU ── */}
      <section id="featured-menu" className="bg-[#F7F1D4]/55 border-y border-[#E6E2D6] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1A1918] tracking-[-0.03em]">
                Made fresh, made to order.
              </h2>
              <p className="text-[#5C5852] mt-2 text-base">
                Signature chilled & hot drinks plus daily-baked bites — editable live from Super Admin.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'featured', label: 'Featured' },
                  { id: 'chilled', label: 'Chilled 500 ml' },
                  { id: 'hot', label: 'Hot 250 ml' },
                  { id: 'bakes', label: 'Bakes & Bites' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMenuTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    menuTab === tab.id
                      ? 'bg-[#3656A1] text-white border-[#3656A1]'
                      : 'bg-white text-[#1A1918] border-[#E6E2D6] hover:border-[#3656A1]/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProducts.map((prod) => (
              <article
                key={prod.id}
                className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-3xl overflow-hidden flex flex-col group"
              >
                <div className="relative aspect-[4/3] bg-[#F1E6AD]/40 overflow-hidden">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  {prod.bestseller && (
                    <span className="absolute top-3 left-3 bg-[#F1E6AD] text-[#1A1918] text-[11px] font-bold px-3 py-1 rounded-full">
                      Crowd Favourite
                    </span>
                  )}
                  {prod.volume && (
                    <span className="absolute bottom-3 right-3 bg-[#1A1918]/78 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                      {prod.volume}
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display font-bold text-lg text-[#1A1918] leading-snug">
                        {prod.name}
                      </h3>
                      <span className="font-display font-extrabold text-lg text-[#3656A1] tabular-nums shrink-0">
                        ₹{prod.price}
                      </span>
                    </div>
                    <p className="text-sm text-[#5C5852] mt-1.5 leading-relaxed line-clamp-2">
                      {prod.description}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedProduct(prod)}
                    disabled={!prod.available}
                    className={`w-full py-2.5 px-4 rounded-full font-display font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                      prod.available
                        ? 'bg-[#3656A1] hover:bg-[#2A4482] text-white'
                        : 'bg-[#E6E2D6] text-[#5C5852] cursor-not-allowed'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    {prod.available ? 'Add to Order' : 'Currently Unavailable'}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              to="/order"
              className="inline-flex items-center gap-2 bg-[#1A1918] hover:bg-[#2c2a28] text-[#FBFAF6] font-display font-bold px-7 py-3.5 rounded-full text-sm transition"
            >
              View Full Digital Menu & Customise
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── THE WORKPLACE KIOSK SHOWCASE (AI-Polished Real Photo) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="rounded-3xl overflow-hidden border border-[#E6E2D6] shadow-lg bg-white aspect-[4/3]">
              <img
                src="./images/kiosk-hero.jpg"
                alt="Mirai Cafe compact mobile espresso kiosk inside a modern corporate lobby"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1A1918] tracking-[-0.03em] leading-tight">
              Compact, welcoming, and built for the workday.
            </h2>
            <p className="text-[#5C5852] leading-relaxed">
              No vending machine compromises. Our self-contained mobile espresso bar activates office lobbies and tech park pantries with real baristas, Italian-grade commercial machines, and a fresh bakery spread.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { icon: Plug, label: '100% plug-and-play', sub: 'Single standard power point' },
                { icon: Zap, label: 'Zero civil work', sub: 'Carries its own water supply' },
                { icon: Clock, label: 'Built for rush hour', sub: 'Streamlined digital queue' },
                { icon: ShieldCheck, label: 'Workplace exclusive', sub: 'Restricted office kiosks' },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.label}
                    className="bg-white border border-[#E6E2D6] rounded-2xl p-3.5 flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#EBF0F9] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#3656A1]" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm text-[#1A1918]">{feat.label}</p>
                      <p className="text-xs text-[#5C5852] mt-0.5">{feat.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── BRAND STORY ── */}
      <section id="our-story" className="bg-[#3656A1] text-[#FBFAF6] relative overflow-hidden">
        <MiraiArrowheads
          className="absolute -left-20 -top-20 w-[340px] h-[340px] opacity-[0.08] pointer-events-none"
          color="#F1E6AD"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="font-display font-bold text-[#F1E6AD] text-sm">
                life’s too short for bad coffee
              </p>
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white leading-[1.08] tracking-[-0.03em]">
                Freshness isn’t a feature. It’s the foundation.
              </h2>
              <p className="text-[#FBFAF6]/90 text-base sm:text-lg leading-relaxed">
                In a world that never slows down, Mirai Cafe is built to keep up with flavour, freshness and intention.
              </p>
              <p className="text-[#FBFAF6]/80 text-base leading-relaxed">
                Every cup is made to order with real ingredients, bold flavour and zero shortcuts. The double arrowheads in our logo stand for a progressive future — coffee crafted as fuel for people who keep moving forward.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-3xl overflow-hidden aspect-[4/5] border border-white/15">
                <img
                  src="./images/iced-latte.jpg"
                  alt="Mirai Cafe layered iced latte"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-3xl overflow-hidden aspect-[4/5] border border-white/15 mt-8">
                <img
                  src="./images/hot-latte-art.jpg"
                  alt="Freshly poured Mirai Cafe latte art"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── REAL GUEST FEEDBACK (From Attached PDFs) ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#1A1918] tracking-[-0.03em]">
              What our first office guests are saying.
            </h2>
            <p className="text-[#5C5852] mt-2 text-base">
              Real handwritten feedback collected directly at Mirai Cafe tech park pop-ups and kiosks.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {FEEDBACK_HIGHLIGHTS.stats.map((st) => (
            <div
              key={st.label}
              className="bg-[#3656A1] text-[#FBFAF6] rounded-3xl p-5 sm:p-6"
            >
              <p className="font-display font-extrabold text-3xl sm:text-4xl text-[#F1E6AD] tabular-nums">
                {st.value}
              </p>
              <p className="text-xs sm:text-sm text-[#FBFAF6]/85 mt-2 leading-snug">{st.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEEDBACK_HIGHLIGHTS.quotes.map((q) => (
            <div
              key={q.name}
              className="bg-white border border-[#E6E2D6] rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <Quote className="w-6 h-6 text-[#E0D28B] mb-3" />
                <p className="text-sm sm:text-base text-[#1A1918] leading-relaxed">
                  “{q.text}”
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E6E2D6]">
                <span className="font-display font-bold text-sm text-[#3656A1]">— {q.name}</span>
                <span className="text-[11px] font-semibold bg-[#F7F1D4] text-[#1A1918] px-2.5 py-1 rounded-full">
                  {q.tag}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2 items-center">
          <span className="text-xs font-bold text-[#5C5852] mr-1">Guests keep ordering:</span>
          {FEEDBACK_HIGHLIGHTS.crowdFavourites.map((fav) => (
            <span
              key={fav}
              className="text-xs font-semibold bg-[#F7F1D4] text-[#1A1918] border border-[#E0D28B]/70 px-3 py-1 rounded-full"
            >
              {fav}
            </span>
          ))}
        </div>
      </section>

      {/* ── SUBSCRIPTION & REWARDS SECTION ── */}
      <section className="bg-[#F1E6AD] py-16 sm:py-24 border-t border-[#E0D28B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-[#1A1918] tracking-[-0.03em] leading-[1.08]">
                Your Coffee Habit Just Got Better.
              </h2>
              <p className="text-[#1A1918]/80 text-base sm:text-lg leading-relaxed max-w-xl">
                Turn your daily ritual into instant savings and free cups. Earn digital stamps automatically on every order, or lock in a monthly coffee pass for faster checkout.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#FBFAF6] rounded-3xl p-5 border border-[#E0D28B]">
                  <div className="w-10 h-10 rounded-2xl bg-[#3656A1] flex items-center justify-center mb-3">
                    <Gift className="w-5 h-5 text-[#F1E6AD]" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#1A1918]">
                    Buy 9, Get 10th Free
                  </h3>
                  <p className="text-sm text-[#5C5852] mt-1">
                    Now digital — synced live to both your profile and the barista screen.
                  </p>
                  <p className="mt-3 text-xs font-bold text-[#3656A1] tabular-nums">
                    Your card: {state.customer.loyaltyStamps} / 10 stamps completed
                  </p>
                </div>

                <div className="bg-[#3656A1] text-[#FBFAF6] rounded-3xl p-5">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center mb-3">
                    <CreditCard className="w-5 h-5 text-[#F1E6AD]" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">
                    Mirai Monthly Pass
                  </h3>
                  <p className="text-sm text-[#FBFAF6]/80 mt-1">
                    20 coffees / month · <span className="line-through opacity-70">₹2,500</span>{' '}
                    <strong className="text-[#F1E6AD]">₹2,300</strong>
                  </p>
                  {pass && (
                    <p className="mt-3 text-xs font-bold text-[#F1E6AD] tabular-nums">
                      Demo active: {pass.remainingDrinks} of {pass.totalDrinks} remaining
                    </p>
                  )}
                </div>
              </div>

              <Link
                to="/account#passes"
                className="inline-flex items-center gap-2 bg-[#3656A1] hover:bg-[#2A4482] text-white font-display font-bold px-7 py-3.5 rounded-full text-sm transition"
              >
                Explore Coffee Passes
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border-2 border-[#FBFAF6] aspect-[4/3]">
                <img
                  src="./images/loyalty-cards.jpg"
                  alt="Official Mirai Cafe loyalty stamp cards: Collect 9 stamps, your 10th drink is on us"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-[#3656A1]/92 backdrop-blur-xs text-white rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-sm">
                      Collect 9 stamps · 10th is on us
                    </p>
                    <p className="text-xs text-[#F1E6AD] mt-0.5">
                      Our physical stamp card, now built right into the app.
                    </p>
                  </div>
                  <MiraiArrowheads className="w-7 h-7 shrink-0" color="#F1E6AD" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      </div>

      <CustomiseModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};
