import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Home,
  Coffee,
  Radar,
  Menu,
  X,
  CreditCard,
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
  const { state } = useMirai();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = state.cart.reduce((s, item) => s + item.quantity, 0);
  const activeOrder = state.orders.find(
    (o) =>
      o.customerId === state.customer.id &&
      o.status !== 'completed' &&
      o.status !== 'cancelled'
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFAF6] text-[#1A1918]">
      <PWAInstallBanner />

      {/* Top Sticky Glass Header */}
      <header className="sticky top-0 z-40 mirai-glass-nav transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" aria-label="Mirai Cafe Home">
            <MiraiLogo variant="cobalt" size="md" showTagline />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#1A1918]">
            <Link to="/order" className="hover:text-[#3656A1] transition">
              Menu
            </Link>
            <Link
              to="/#how-it-works"
              className="hover:text-[#3656A1] transition"
            >
              How It Works
            </Link>
            <Link
              to="/#our-story"
              className="hover:text-[#3656A1] transition"
            >
              Our Story
            </Link>
            <Link to="/account" className="hover:text-[#3656A1] transition">
              Passes & Account
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {activeOrder && (
              <Link
                to={`/track/${activeOrder.id}`}
                className="hidden sm:inline-flex items-center gap-1.5 bg-[#F1E6AD] text-[#1A1918] text-xs font-bold px-3 py-1.5 rounded-full hover:bg-[#E0D28B] transition"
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
              className="hidden sm:inline-flex items-center bg-[#3656A1] hover:bg-[#2A4482] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition"
            >
              Order Coffee
            </Link>

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-full hover:bg-[#F1E6AD]/60"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile slide-down nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/50 bg-[#FBFAF6]/75 backdrop-blur-2xl backdrop-saturate-180 px-4 py-4 space-y-2 animate-fade-up">
            <Link
              to="/order"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-[#1A1918]"
            >
              Digital Menu
            </Link>
            <Link
              to="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-[#1A1918]"
            >
              How It Works
            </Link>
            <Link
              to="/#our-story"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-[#1A1918]"
            >
              Our Story
            </Link>
            <Link
              to="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-[#1A1918]"
            >
              Passes & Account
            </Link>
            <Link
              to="/order"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-center mt-2 bg-[#3656A1] text-white font-semibold py-2.5 rounded-full text-sm"
            >
              Order Coffee
            </Link>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Mobile App Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 mirai-glass-bottom px-2 pt-1.5 safe-bottom flex items-center justify-around">
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/order', label: 'Order', icon: Coffee },
          {
            to: activeOrder ? `/track/${activeOrder.id}` : '/track',
            label: 'Track',
            icon: Radar,
            badge: activeOrder?.status === 'ready',
          },
          { to: '/account#passes', label: 'Passes', icon: CreditCard },
          { to: '/account', label: 'Account', icon: User },
        ].map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={label}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold transition ${
                isActive ? 'text-[#3656A1]' : 'text-[#5C5852]'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
            {badge && (
              <span className="absolute top-0.5 right-2.5 w-2 h-2 rounded-full bg-[#16A34A] ring-2 ring-[#FBFAF6]" />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <footer className="bg-[#1A1918] text-[#FBFAF6] pt-16 pb-24 md:pb-12 mt-auto">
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
