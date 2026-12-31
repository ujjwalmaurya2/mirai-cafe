import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Sparkles, AlertTriangle, Coffee, Gift, CreditCard } from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import type { NotificationItem } from '../types';

interface Props {
  audience: NotificationItem['audience'];
  light?: boolean;
}

export const NotificationBell: React.FC<Props> = ({ audience, light = false }) => {
  const { state, markNotificationsRead } = useMirai();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const items = state.notifications.filter(
    (n) => n.audience === audience || n.audience === 'all'
  );
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const iconFor = (type: NotificationItem['type']) => {
    switch (type) {
      case 'order':
        return <Coffee className="w-4 h-4 text-[#3656A1]" />;
      case 'loyalty':
        return <Gift className="w-4 h-4 text-[#B45309]" />;
      case 'subscription':
        return <CreditCard className="w-4 h-4 text-[#3656A1]" />;
      case 'inventory':
        return <AlertTriangle className="w-4 h-4 text-[#DC2626]" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#3656A1]" />;
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className={`relative p-2 rounded-full transition cursor-pointer ${
          light
            ? 'text-white hover:bg-white/15'
            : 'text-[#1A1918] hover:bg-[#F1E6AD]/60'
        }`}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#3656A1] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#FBFAF6] tabular-nums">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-up">
          <div className="px-4 py-3 border-b border-[#E6E2D6] flex items-center justify-between bg-[#F7F1D4]/60">
            <h3 className="font-display font-bold text-sm text-[#1A1918]">
              Notifications {unread > 0 && `(${unread})`}
            </h3>
            {unread > 0 && (
              <button
                onClick={() => markNotificationsRead(audience)}
                className="text-xs font-semibold text-[#3656A1] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-[#E6E2D6]">
            {items.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5C5852]">
                All caught up — no notifications right now.
              </div>
            ) : (
              items.slice(0, 12).map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 flex items-start gap-3 ${!n.read ? 'bg-[#EBF0F9]/45' : ''}`}
                >
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#E6E2D6] flex items-center justify-center shrink-0 mt-0.5">
                    {iconFor(n.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-[#1A1918] leading-snug">{n.title}</p>
                      <span className="text-[10px] text-[#5C5852] shrink-0 tabular-nums">
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C5852] mt-0.5 leading-relaxed">{n.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="px-4 py-2 border-t border-[#E6E2D6] bg-white text-[11px] text-[#5C5852] text-center">
            Demo in-app alerts · Ready for Web Push in production
          </div>
        </div>
      )}
    </div>
  );
};
