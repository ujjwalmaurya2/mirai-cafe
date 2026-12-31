import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  ShoppingBag,
  Coffee,
  Boxes,
  CreditCard,
  Gift,
  Users,
  BarChart3,
  Bell,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { MiraiLogo } from '../components/MiraiLogo';
import { NotificationBell } from '../components/NotificationBell';
import { AdminOverview } from './admin/AdminOverview';
import { AdminInventory } from './admin/AdminInventory';
import { AdminLocations, AdminMenu, AdminOrders } from './admin/AdminOperations';
import {
  AdminLoyalty,
  AdminNotifications,
  AdminReports,
  AdminStaff,
  AdminSubscriptions,
} from './admin/AdminGrowth';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'menu', label: 'Menu & Recipes', icon: Coffee },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'loyalty', label: 'Loyalty & Offers', icon: Gift },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview onNavigate={setActiveTab} />;
      case 'locations':
        return <AdminLocations />;
      case 'orders':
        return <AdminOrders />;
      case 'menu':
        return <AdminMenu />;
      case 'inventory':
        return <AdminInventory />;
      case 'subscriptions':
        return <AdminSubscriptions />;
      case 'loyalty':
        return <AdminLoyalty />;
      case 'staff':
        return <AdminStaff />;
      case 'reports':
        return <AdminReports />;
      case 'notifications':
        return <AdminNotifications />;
      default:
        return <AdminOverview onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FBFAF6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#1A1918] text-[#FBFAF6] fixed inset-y-0 left-0 z-30">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <MiraiLogo variant="light" size="sm" />
        </div>
        <div className="px-4 pt-4 pb-2">
          <span className="text-[11px] font-bold text-[#F1E6AD] bg-white/10 px-2.5 py-1 rounded-full">
            Super Admin Console
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                activeTab === id
                  ? 'bg-[#3656A1] text-white font-semibold'
                  : 'text-[#FBFAF6]/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-semibold text-[#F1E6AD] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Customer Site
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 h-full bg-[#1A1918] text-[#FBFAF6] flex flex-col p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <MiraiLogo variant="light" size="sm" />
              <button onClick={() => setSidebarOpen(false)} className="text-white/75 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setActiveTab(id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    activeTab === id
                      ? 'bg-[#3656A1] text-white'
                      : 'text-[#FBFAF6]/75 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-[#FBFAF6]/92 backdrop-blur-md border-b border-[#E6E2D6] px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl hover:bg-[#F1E6AD]/60"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-sm sm:text-base text-[#1A1918]">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline text-xs font-semibold bg-[#F1E6AD] text-[#1A1918] px-3 py-1 rounded-full">
              Demo Telemetry
            </span>
            <NotificationBell audience="admin" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
