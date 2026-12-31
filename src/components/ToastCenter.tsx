import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useMirai } from '../store/MiraiContext';

export const ToastCenter: React.FC = () => {
  const { toasts, dismissToast } = useMirai();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none">
      {toasts.map((t) => {
        const icon =
          t.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
          ) : t.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          ) : t.tone === 'error' ? (
            <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#3656A1] shrink-0 mt-0.5" />
          );

        return (
          <div
            key={t.id}
            className="pointer-events-auto bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl shadow-xl px-3.5 py-3 flex items-start gap-2.5 animate-fade-up"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#1A1918] leading-snug">{t.title}</p>
              <p className="text-xs text-[#5C5852] mt-0.5 leading-relaxed">{t.body}</p>
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-[#5C5852] hover:text-[#1A1918] p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
