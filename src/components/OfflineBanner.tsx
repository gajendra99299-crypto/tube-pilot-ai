import React from 'react';
import { WifiOff, Server } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';

export const OfflineBanner: React.FC = () => {
  const { isOffline } = usePWA();

  if (!isOffline) return null;

  return (
    <div
      id="offline-status-banner"
      className="bg-amber-950/90 border-b border-amber-500/50 px-4 py-2 text-amber-200 text-xs flex items-center justify-between gap-3 shadow-md"
    >
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
        <span className="truncate">
          <strong>Device Offline:</strong> Showing cached dashboard. Cloud worker continues scheduled uploads independently.
        </span>
      </div>
      <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 shrink-0">
        <Server className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Server Autonomous</span>
      </div>
    </div>
  );
};
