import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { MiraiArrowheads } from './MiraiLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PWAInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('mirai_pwa_dismissed') === '1';
    } catch {
      return false;
    }
  });

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed || isStandalone) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setDismissed(true);
    } else {
      setShowInstructions(true);
    }
  };

  return (
    <>
      <div className="bg-[#3656A1] text-[#FBFAF6] px-4 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#2A4482] flex items-center justify-center shrink-0">
            <MiraiArrowheads className="w-4 h-4" color="#F1E6AD" />
          </div>
          <p className="truncate">
            <strong className="font-semibold">Install Mirai Cafe Web App</strong>
            <span className="hidden sm:inline text-white/80"> — order from your home screen in one tap.</span>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleInstall}
            className="bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918] font-bold px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Install App
          </button>
          <button
            onClick={() => {
              setDismissed(true);
              try {
                sessionStorage.setItem('mirai_pwa_dismissed', '1');
              } catch {
                // ignore
              }
            }}
            className="text-white/75 hover:text-white p-1"
            aria-label="Dismiss install banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showInstructions && (
        <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FBFAF6] rounded-3xl max-w-sm w-full p-6 border border-[#E6E2D6] shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-2xl bg-[#3656A1] flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-[#F1E6AD]" />
              </div>
              <button
                onClick={() => setShowInstructions(false)}
                className="p-1.5 rounded-full hover:bg-[#E6E2D6]/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-display font-bold text-xl text-[#1A1918]">
              Add Mirai Cafe to Home Screen
            </h3>
            <p className="text-sm text-[#5C5852] mt-2 leading-relaxed">
              This is an installable Progressive Web App (PWA) for instant desk-to-kiosk ordering — no app store needed.
            </p>
            <div className="mt-4 space-y-2.5 text-sm text-[#1A1918] bg-[#F7F1D4]/70 rounded-2xl p-4">
              <p><strong>Chrome / Edge (Desktop & Android):</strong> Tap the browser menu (⋮) and choose <em>Install Mirai Cafe</em> or <em>Add to Home Screen</em>.</p>
              <p><strong>Safari (iPhone / iPad):</strong> Tap the Share button and select <em>Add to Home Screen</em>.</p>
            </div>
            <button
              onClick={() => setShowInstructions(false)}
              className="w-full mt-5 bg-[#3656A1] hover:bg-[#2A4482] text-white font-semibold py-3 rounded-full transition cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
