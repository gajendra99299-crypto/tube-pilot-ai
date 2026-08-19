import React, { useState } from 'react';
import { Download, X, Smartphone, CheckCircle2, ArrowRight } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export const MobileInstallBanner: React.FC = () => {
  const { isInstallable, isStandalone, triggerInstall, platform } = usePWA();
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  // If already installed or dismissed, don't show the banner
  if (isStandalone || isDismissed) {
    return null;
  }

  // Show banner if installable or on Android/mobile Chrome
  return (
    <div
      id="mobile-pwa-install-banner"
      className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-900 border-b border-red-500/40 px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0 shadow-sm">
          <Smartphone className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <strong className="text-white font-bold text-xs truncate">Install DriveTube AI</strong>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 uppercase">
              Android PWA
            </span>
          </div>
          <p className="text-[11px] text-slate-300 truncate">
            Add to home screen for full-screen offline access & instant loading
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          id="btn-install-banner-action"
          onClick={async () => {
            if (isInstallable) {
              await triggerInstall();
            } else {
              alert('Tap Chrome menu (⋮) -> "Add to Home screen" to install.');
            }
          }}
          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Install App</span>
          <span className="sm:hidden">Install</span>
        </button>

        <button
          id="btn-dismiss-install-banner"
          onClick={() => setIsDismissed(true)}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          aria-label="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
