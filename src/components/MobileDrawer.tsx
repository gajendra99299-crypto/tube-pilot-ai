import React from 'react';
import {
  X,
  FolderSync,
  Youtube,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  History,
  Terminal,
  Settings,
  Download,
  CheckCircle2,
  ExternalLink,
  Smartphone,
  Server,
  Cloud,
  Layers,
  Activity,
  Calendar,
  RefreshCw,
  Wand2,
} from 'lucide-react';
import { YouTubeChannel, GoogleAuthUser, AutomationSettings } from '../types';
import { usePWA } from '../hooks/usePWA';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: AutomationSettings;
  channel: YouTubeChannel | null;
  user: GoogleAuthUser | null;
  onOpenConnectModal: () => void;
  onOpenWizardModal?: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  settings,
  channel,
  user,
  onOpenConnectModal,
  onOpenWizardModal,
}) => {
  const { isInstallable, isStandalone, triggerInstall, platform } = usePWA();

  if (!isOpen) return null;

  const handleNav = (tabId: string) => {
    setActiveTab(tabId);
    onClose();
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: Layers, desc: 'Queue & publishing summary' },
    { id: 'status', label: 'System Status Matrix', icon: Activity, desc: '24/7 background worker health' },
    { id: 'drive', label: 'Google Drive Sync', icon: FolderSync, desc: 'Folder scanner & video ingestion' },
    { id: 'youtube', label: 'YouTube Channel', icon: Youtube, desc: 'Channel privacy & quota tracking' },
    { id: 'queue', label: 'Upload Queue', icon: RefreshCw, desc: 'Manage pending & ready videos' },
    { id: 'scheduler', label: 'Automated Scheduler', icon: Calendar, desc: 'Daily release windows & timezone' },
    { id: 'agent', label: 'Autonomous AI Agent', icon: ShieldCheck, desc: 'Self-healing & AutoFix loop' },
    { id: 'ai-studio', label: 'AI Metadata Studio', icon: Sparkles, desc: 'Gemini SEO titles, tags & descriptions' },
    { id: 'analytics', label: 'Channel Analytics', icon: TrendingUp, desc: 'Growth metrics & publish tracking' },
    { id: 'history', label: 'Upload History', icon: History, desc: 'Archived uploads & direct links' },
    { id: 'logs', label: 'Server Terminal Logs', icon: Terminal, desc: 'Raw daemon & audit trail' },
    { id: 'settings', label: 'Settings & Cloud Config', icon: Settings, desc: 'OAuth keys & Google Cloud setup' },
  ];

  return (
    <div className="md:hidden fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-xs bg-slate-900 border-l border-slate-800 h-full flex flex-col z-10 shadow-2xl overflow-y-auto safe-area-bottom">
        {/* Header */}
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white font-black text-sm">
              <Youtube className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-white">
                Drive<span className="text-red-500">Tube</span> <span className="text-amber-400">AI</span>
              </div>
              <div className="text-[10px] text-slate-400">Android PWA Edition</div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PWA Install Action / Standalone Status */}
        <div className="p-3 border-b border-slate-800/60 bg-slate-950/30">
          {isStandalone ? (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-xs">
                <div className="font-bold text-emerald-300">Installed Mobile App</div>
                <div className="text-[10px] text-slate-400">Running in standalone window</div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-gradient-to-br from-red-950/40 via-slate-900 to-slate-900 border border-red-500/30 space-y-2">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-red-400" />
                <span className="text-xs font-bold text-white">Install App on Android</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-tight">
                Add to your Android home screen for full-screen offline access.
              </p>
              <button
                id="btn-drawer-install-pwa"
                onClick={async () => {
                  if (isInstallable) {
                    await triggerInstall();
                  } else {
                    alert('To install on Android Chrome: Tap the ⋮ menu in Chrome and select "Add to Home screen" or "Install app".');
                  }
                }}
                className="w-full py-2 px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isInstallable ? 'Add to Home Screen' : 'Install Instructions'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Quick Setup Wizard Button */}
        {onOpenWizardModal && (
          <div className="px-3 pt-2">
            <button
              onClick={() => {
                onOpenWizardModal();
                onClose();
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Launch 9-Step Setup Wizard</span>
            </button>
          </div>
        )}

        {/* Navigation List */}
        <div className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
            Application Views
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`drawer-nav-${item.id}`}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition text-left cursor-pointer ${
                  isActive
                    ? 'bg-red-600/15 text-red-400 border border-red-500/30'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <span className={`p-2 rounded-lg ${isActive ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold truncate">{item.label}</div>
                  <div className="text-[10px] text-slate-400 truncate">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 24/7 Headless Architecture Info Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 text-xs space-y-2">
          <div className="flex items-center gap-2 text-emerald-400">
            <Server className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold uppercase tracking-wider">24/7 Cloud Worker</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            Phone acts as control dashboard only. The backend worker executes scheduled uploads independently on the server.
          </p>
        </div>
      </div>
    </div>
  );
};
