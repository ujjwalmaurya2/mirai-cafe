import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Home,
  Coffee,
  Radar,
  CreditCard,
  MapPin,
  ChevronDown,
  Check,
  X,
  ShieldCheck,
} from 'lucide-react';
import { MiraiLogo } from './MiraiLogo';
import { NotificationBell } from './NotificationBell';
import { PWAInstallBanner } from './PWAInstallBanner';
import { CartDrawer } from './CartDrawer';
import { useMirai } from '../store/MiraiContext';

interface Props {
  children: React.ReactNode;
}

export const CustomerLayout: React.FC<Props> = ({ children }) => {
  const { state, selectCustomerLocation } = useMirai();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileLocOpen, setMobileLocOpen] = useState(false);

  const activeLocation = state.locations.find((l) => l.id === state.customer.assignedLocationId);
  const cartCount = state.cart.reduce((s, item) => s + item.quantity, 0);
  const activeOrder = state.orders.find(
    (o) =>
      o.customerId === state.customer.id &&
      o.status !== 'completed' &&
      o.status !== 'cancelled'
  );
  const passRemaining = state.customer.subscription?.remainingDrinks ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFAF6] text-[#1A1918]">
      <PWAInstallBanner />

      {/* Mobile-only abCoffee-style Solid Top App Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-[#FBFAF6] border-b border-[#E6E2D6] px-4 h-[68px] flex items-center justify-between gap-2">
        <button
          onClick={() => setMobileLocOpen(true)}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
          aria-label="Change workplace kiosk"
        >
          <div className="w-9 h-9 rounded-xl bg-[#3656A1] text-[#F1E6AD] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-1">
              <span className="font-display font-extrabold text-[13px] text-[#1A1918] truncate max-w-[140px]">
                {activeLocation ? activeLocation.name.split('–')[0].trim() : 'Select Kiosk'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#3656A1] shrink-0" />
            </div>
            <p className="text-[10px] font-medium text-[#5C5852] truncate max-w-[155px]">
              {activeLocation ? activeLocation.floor : 'Mirai Cafe · Pickup'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {state.customer.subscription && (
            <Link
              to="/account#passes"
              className="bg-[#F1E6AD] border border-[#E0D28B] text-[#1A1918] text-[10px] font-extrabold px-2.5 py-1 rounded-full tabular-nums inline-flex items-center gap-1"
            >
              <CreditCard className="w-3 h-3 text-[#3656A1]" />
              {passRemaining}
            </Link>
          )}
          <NotificationBell audience="customer" />
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 rounded-full hover:bg-[#F1E6AD]/60 transition cursor-pointer"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#3656A1] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#FBFAF6] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Desktop Sticky Glass Header (100% unchanged) */}
      <header className="hidden md:block sticky top-0 z-40 mirai-glass-nav transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" aria-label="Mirai Cafe Home">
            <MiraiLogo variant="cobalt" size="md" showTagline />
          </Link>

          {/* Desktop Navigation */}
          <nav className="flex items-center gap-7 text-sm font-medium text-[#1A1918]">
            <Link to="/order" className="hover:text-[#3656A1] transition">
              Menu
            </Link>
            <Link to="/#how-it-works" className="hover:text-[#3656A1] transition">
              How It Works
            </Link>
            <Link to="/#our-story" className="hover:text-[#3656A1] transition">
              Our Story
            </Link>
            <Link to="/account" className="hover:text-[#3656A1] transition">
              Passes & Account
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2.5">
            {activeOrder && (
              <Link
                to={`/track/${activeOrder.id}`}
                className="inline-flex items-center gap-1.5 bg-[#F1E6AD] text-[#1A1918] text-xs font-bold px-3 py-1.5 rounded-full hover:bg-[#E0D28B] transition"
              >
                <span className="w-2 h-2 rounded-full bg-[#3656A1] animate-pulse-ring" />
                {activeOrder.status === 'ready' ? 'Coffee Ready!' : `Track ${activeOrder.orderNumber}`}
              </Link>
            )}

            <NotificationBell audience="customer" />

            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-full hover:bg-[#F1E6AD]/60 transition cursor-pointer"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#3656A1] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#FBFAF6] tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              to="/order"
              className="inline-flex items-center bg-[#3656A1] hover:bg-[#2A4482] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition"
            >
              Order Coffee
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Mobile App Bottom Tab Bar (Solid #FBFAF6 — abCoffee 5-tab navigation) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 mirai-glass-bottom px-1 pt-1.5 safe-bottom flex items-center justify-around">
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/order', label: 'Menu', icon: Coffee },
          { to: '/account#passes', label: 'Pass', icon: CreditCard },
          {
            to: activeOrder ? `/track/${activeOrder.id}` : '/track',
            label: 'Track',
            icon: Radar,
            badge: activeOrder?.status === 'ready',
          },
          { to: '/account', label: 'Profile', icon: User },
        ].map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl text-[10px] font-bold transition ${
                isActive ? 'text-[#3656A1] bg-[#EBF0F9]' : 'text-[#5C5852]'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
            {badge && (
              <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-[#16A34A] ring-2 ring-[#FBFAF6]" />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Mobile Top-Bar Office Picker Bottom Sheet */}
      {mobileLocOpen && (
        <div
          className="md:hidden fixed inset-0 z-[70] bg-[#1A1918]/55 flex items-end justify-center"
          onClick={() => setMobileLocOpen(false)}
        >
          <div
            className="bg-[#FBFAF6] w-full rounded-t-3xl p-5 space-y-4 border-t border-[#E6E2D6] animate-fade-up safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#D5D0C3] mx-auto -mt-1 mb-1" />
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-extrabold text-lg text-[#1A1918]">
                  Select your office kiosk
                </h2>
                <p className="text-xs text-[#5C5852]">Workplace pickup only</p>
              </div>
              <button
                onClick={() => setMobileLocOpen(false)}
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
                        setMobileLocOpen(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 flex items-center justify-between gap-3 cursor-pointer ${
                        isActive ? 'bg-[#EBF0F9] border-[#3656A1]' : 'bg-white border-[#E6E2D6]'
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
              Prices and menu sync directly to your chosen office kiosk.
            </p>
          </div>
        </div>
      )}

      {/* Footer (desktop only — keeps mobile feeling like a native coffee app) */}
      <footer className="hidden md:block bg-[#1A1918] text-[#FBFAF6] pt-16 pb-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <MiraiLogo variant="light" size="lg" showTagline />
              <p className="text-sm text-[#FBFAF6]/70 max-w-sm leading-relaxed">
                Premium manned coffee kiosks built for modern workplaces. Every drink is crafted with 18g freshly ground single-origin Chikmagalur coffee.
              </p>
              <p className="font-display font-bold text-[#F1E6AD] text-sm">
                good vibes, great sips.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="font-display font-bold text-sm text-white">Explore</h4>
              <ul className="space-y-2 text-sm text-[#FBFAF6]/70">
                <li><Link to="/" className="hover:text-[#F1E6AD] transition">Home</Link></li>
                <li><Link to="/order" className="hover:text-[#F1E6AD] transition">Digital Menu</Link></li>
                <li><Link to="/#how-it-works" className="hover:text-[#F1E6AD] transition">How It Works</Link></li>
                <li><Link to="/#our-story" className="hover:text-[#F1E6AD] transition">Our Story</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="font-display font-bold text-sm text-white">Ecosystem</h4>
              <ul className="space-y-2 text-sm text-[#FBFAF6]/70">
                <li><Link to="/account" className="hover:text-[#F1E6AD] transition">Passes & Loyalty</Link></li>
                <li><Link to="/track" className="hover:text-[#F1E6AD] transition">Live Order Track</Link></li>
                <li><Link to="/barista" className="hover:text-[#F1E6AD] transition">Barista Dashboard</Link></li>
                <li><Link to="/admin" className="hover:text-[#F1E6AD] transition">Super Admin</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h4 className="font-display font-bold text-sm text-white">Contact (Demo)</h4>
              <ul className="space-y-2 text-sm text-[#FBFAF6]/70">
                <li>hello@miraicafe-example.com</li>
                <li>Tech Park Kiosks · Workplace Lobby Hours</li>
                <li>[Office Address Placeholder]</li>
                <li>[Phone Placeholder]</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FBFAF6]/55">
            <p>© {new Date().getFullYear()} Mirai Cafe. Interactive product demonstration with sample data.</p>
            <div className="flex items-center gap-6">
              <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Privacy Policy</a>
              <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Terms & Conditions</a>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
};
