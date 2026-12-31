import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Coffee, LayoutDashboard, RotateCcw, Sparkles, UserCheck, ChevronUp, ChevronDown } from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import type { UserRole } from '../types';

export const DemoSwitcher: React.FC = () => {
  const { state, setActiveRole, resetDemoData } = useMirai();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);

  const currentView: UserRole = location.pathname.startsWith('/barista')
    ? 'barista'
    : location.pathname.startsWith('/admin')
      ? 'admin'
      : 'customer';

  const switchTo = (role: UserRole) => {
    setActiveRole(role);
    if (role === 'customer') navigate('/');
    if (role === 'barista') navigate('/barista');
    if (role === 'admin') navigate('/admin');
    setExpanded(false);
  };

  const pendingCount = state.orders.filter(
    (o) => o.locationId === state.activeBaristaLocationId && (o.status === 'placed' || o.status === 'accepted')
  ).length;

  return (
    <div className="fixed bottom-[140px] md:bottom-5 right-3 md:right-5 z-50 flex flex-col items-end gap-2">
      {expanded && (
        <div className="bg-[#1A1918] text-[#FBFAF6] rounded-2xl p-2 shadow-2xl border border-white/10 w-56 animate-fade-up">
          <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-white/10 mb-1.5">
            <span className="text-[11px] font-medium text-[#F1E6AD] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Demo Access
            </span>
          </div>
          <div className="space-y-1">
            <button
              onClick={() => switchTo('customer')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition ${
                currentView === 'customer'
                  ? 'bg-[#3656A1] text-white'
                  : 'text-[#FBFAF6]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <Coffee className="w-4 h-4" /> Customer View
              </span>
            </button>
            <button
              onClick={() => switchTo('barista')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition ${
                currentView === 'barista'
                  ? 'bg-[#3656A1] text-white'
                  : 'text-[#FBFAF6]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <UserCheck className="w-4 h-4" /> Barista Panel
              </span>
              {pendingCount > 0 && (
                <span className="bg-[#F1E6AD] text-[#1A1918] text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              onClick={() => switchTo('admin')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition ${
                currentView === 'admin'
                  ? 'bg-[#3656A1] text-white'
                  : 'text-[#FBFAF6]/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" /> Super Admin
              </span>
            </button>
          </div>
          <div className="border-t border-white/10 mt-1.5 pt-1.5">
            <button
              onClick={() => {
                resetDemoData();
                setExpanded(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-[#FBFAF6]/65 hover:text-[#F1E6AD] hover:bg-white/5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset demo data
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-2 bg-[#1A1918] hover:bg-[#2a2826] text-[#FBFAF6] px-3.5 py-2 rounded-full shadow-lg border border-white/15 text-xs font-semibold transition cursor-pointer"
        aria-label="Toggle Demo Access Switcher"
      >
        <span className="w-2 h-2 rounded-full bg-[#F1E6AD]" />
        <span>
          Demo: {currentView === 'customer' ? 'Customer' : currentView === 'barista' ? 'Barista' : 'Admin'}
        </span>
        {pendingCount > 0 && currentView !== 'barista' && (
          <span className="bg-[#3656A1] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums">
            {pendingCount}
          </span>
        )}
        {expanded ? <ChevronDown className="w-3.5 h-3.5 text-[#F1E6AD]" /> : <ChevronUp className="w-3.5 h-3.5 text-[#F1E6AD]" />}
      </button>
    </div>
  );
};
