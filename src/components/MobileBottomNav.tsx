import React from 'react';
import {
  Layers,
  Activity,
  RefreshCw,
  Calendar,
  Menu,
} from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  queueCount: { total: number; ready: number; uploading: number };
  onOpenMenu: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  queueCount,
  onOpenMenu,
}) => {
  const primaryTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Layers },
    { id: 'status', label: 'Status', icon: Activity, hasPulse: true },
    {
      id: 'queue',
      label: 'Queue',
      icon: RefreshCw,
      badge: queueCount.ready > 0 ? `${queueCount.ready}` : undefined,
    },
    { id: 'scheduler', label: 'Scheduler', icon: Calendar },
  ];

  return (
    <nav
      id="mobile-bottom-nav"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-1.5 shadow-2xl safe-area-bottom"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`mobile-nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center min-w-[64px] min-h-[50px] py-1 px-2 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'text-red-400 bg-red-500/10 font-bold'
                  : 'text-slate-400 hover:text-slate-200 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px] scale-105' : 'stroke-[1.75px]'}`} />
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-slate-950">
                    {tab.badge}
                  </span>
                )}
                {tab.hasPulse && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
              </div>
              <span className="text-[11px] mt-0.5 leading-none">{tab.label}</span>
              {isActive && (
                <span className="w-4 h-0.5 bg-red-500 rounded-full mt-0.5" />
              )}
            </button>
          );
        })}

        {/* More / Menu Drawer Toggle */}
        <button
          id="mobile-nav-menu"
          onClick={onOpenMenu}
          className="relative flex flex-col items-center justify-center min-w-[64px] min-h-[50px] py-1 px-2 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
        >
          <div className="relative">
            <Menu className="w-5 h-5 stroke-[1.75px]" />
          </div>
          <span className="text-[11px] mt-0.5 font-medium leading-none">More</span>
        </button>
      </div>
    </nav>
  );
};
