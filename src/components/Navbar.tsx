import React from 'react';
import {
  Play,
  Pause,
  RefreshCw,
  Youtube,
  FolderSync,
  Layers,
  Sparkles,
  Calendar,
  History,
  Image as ImageIcon,
  Settings as SettingsIcon,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Terminal,
  Wand2,
  Activity,
  Server,
} from 'lucide-react';
import { YouTubeChannel, GoogleAuthUser, AutomationSettings } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  settings: AutomationSettings;
  channel: YouTubeChannel | null;
  user: GoogleAuthUser | null;
  queueCount: { total: number; ready: number; uploading: number };
  isScanning: boolean;
  onToggleAutomation: () => void;
  onManualScan: () => void;
  onOpenConnectModal: () => void;
  onOpenWizardModal?: () => void;
  onOpenMobileDrawer?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  channel,
  user,
  queueCount,
  isScanning,
  onToggleAutomation,
  onManualScan,
  onOpenConnectModal,
  onOpenWizardModal,
  onOpenMobileDrawer,
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Layers },
    { id: 'status', label: 'System Status', icon: Activity },
    { id: 'drive', label: 'Google Drive', icon: FolderSync },
    { id: 'youtube', label: 'YouTube', icon: Youtube },
    {
      id: 'queue',
      label: 'Upload Queue',
      icon: RefreshCw,
      badge: queueCount.ready > 0 ? `${queueCount.ready}` : undefined,
    },
    { id: 'scheduler', label: 'Scheduler', icon: Calendar },
    { id: 'agent', label: 'AI Agent', icon: ShieldCheck },
    { id: 'ai-studio', label: 'AI Metadata', icon: Sparkles },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'history', label: 'History', icon: History },
    { id: 'logs', label: 'Logs', icon: Terminal },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-500/20 text-white font-black text-xl">
              <Youtube className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white font-sans">
                  Drive<span className="text-red-500">Tube</span> <span className="text-amber-400">AI</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  PROD v3.7
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Google Drive to YouTube Automation Agent</p>
            </div>
          </div>

          {/* Center Master Action: START/PAUSE AUTOMATION & SETUP WIZARD */}
          <div className="flex items-center gap-2 sm:gap-3">
            {onOpenWizardModal && (
              <button
                id="btn-open-wizard"
                onClick={onOpenWizardModal}
                title="Launch First-Run Setup Wizard"
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-700/60 transition cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Setup Wizard</span>
              </button>
            )}

            <button
              id="btn-toggle-automation"
              onClick={onToggleAutomation}
              className={`flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-xl text-sm font-bold shadow-md transition-all duration-200 cursor-pointer ${
                settings.enabled
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-emerald-500/20 ring-2 ring-emerald-400/30'
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-500/25'
              }`}
            >
              {settings.enabled ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-950 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-950"></span>
                  </span>
                  <Pause className="w-4 h-4" />
                  <span className="hidden sm:inline">AUTOMATION RUNNING</span>
                  <span className="sm:hidden">RUNNING</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>START AUTOMATION</span>
                </>
              )}
            </button>

            <button
              id="btn-scan-drive-now"
              onClick={onManualScan}
              disabled={isScanning}
              title="Scan Google Drive folder now"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/60 transition cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin text-red-400' : ''}`} />
              <span className="hidden md:inline">{isScanning ? 'Scanning...' : 'Scan Drive'}</span>
            </button>
          </div>

          {/* Right: Connected Account Info */}
          <div className="flex items-center gap-3">
            {channel ? (
              <button
                id="btn-account-pill"
                onClick={onOpenConnectModal}
                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-left transition cursor-pointer"
              >
                <img
                  src={channel.thumbnailUrl || user?.picture || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100'}
                  alt={channel.title}
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-red-500/40"
                />
                <div className="hidden lg:block text-xs">
                  <div className="font-semibold text-slate-200 flex items-center gap-1">
                    <span className="max-w-[130px] truncate">{channel.title}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {channel.subscriberCount.toLocaleString()} subs
                  </div>
                </div>
              </button>
            ) : (
              <button
                id="btn-connect-google"
                onClick={onOpenConnectModal}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-600/15 hover:bg-red-600/25 text-red-400 border border-red-500/30 transition cursor-pointer"
              >
                <Youtube className="w-4 h-4 text-red-500" />
                <span>Connect Channel</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Sub-bar with All 8 Pages */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 overflow-x-auto no-scrollbar pb-1.5 pt-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-slate-850 text-white font-semibold shadow-sm border border-slate-700/80 text-red-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-red-400' : 'text-slate-400'}`} />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-red-500 text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};

