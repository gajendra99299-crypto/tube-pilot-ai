import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Youtube,
  FolderSync,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Save,
  Download,
  Upload,
  Trash2,
  Sliders,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { YOUTUBE_CATEGORIES, SUPPORTED_LANGUAGES, TONE_OPTIONS } from '../types';
import { storage } from '../services/storage';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    user,
    channel,
    logoutGoogle,
    setIsConnectModalOpen,
    addActivityLog,
  } = useAppContext();

  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
    addActivityLog('system', 'Saved updated application settings.');
  };

  const handleResetDefaults = () => {
    if (confirm('Reset all automation settings to default configuration?')) {
      storage.clearAllData();
      window.location.reload();
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-slate-800 text-slate-200 border border-slate-700">
              <SettingsIcon className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Automation Engine Settings</h1>
              <p className="text-xs text-slate-400">
                Configure Google Drive sources, YouTube defaults, Gemini AI model preferences, and retry policies.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {savedNotice && (
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Preferences Saved
            </span>
          )}
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/20 transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Box 1: Account Connections */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Youtube className="w-4 h-4 text-red-500" />
            Google & YouTube Connection
          </h2>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={channel?.thumbnailUrl || user?.picture || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100'}
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-red-500/30"
                />
                <div>
                  <div className="text-sm font-bold text-white">{channel?.title || 'YouTube Creator Channel'}</div>
                  <div className="text-xs text-slate-400">{user?.email || 'creator@youtube.com'}</div>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                Connected
              </span>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">OAuth Scopes: Drive + YouTube Upload</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsConnectModalOpen(true)}
                  className="text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Switch Account
                </button>
                <button
                  type="button"
                  onClick={logoutGoogle}
                  className="text-xs font-semibold text-red-400 hover:text-red-300 cursor-pointer"
                >
                  Disconnect
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Monitored Google Drive Folder</label>
            <input
              type="text"
              value={settings.selectedFolderName}
              onChange={(e) => updateSettings({ selectedFolderName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Box 2: Publishing & YouTube Defaults */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-400" />
            Default Publishing Settings
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Default Privacy</label>
              <select
                value={settings.defaultPrivacy}
                onChange={(e) => updateSettings({ defaultPrivacy: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Default Category</label>
              <select
                value={settings.defaultCategoryId}
                onChange={(e) => updateSettings({ defaultCategoryId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {YOUTUBE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Default Language</label>
              <select
                value={settings.defaultLanguage}
                onChange={(e) => updateSettings({ defaultLanguage: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Check Interval (Minutes)</label>
              <input
                type="number"
                min={5}
                max={1440}
                value={settings.checkIntervalMinutes}
                onChange={(e) => updateSettings({ checkIntervalMinutes: parseInt(e.target.value, 10) || 15 })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Default Call to Action (CTA)</label>
            <input
              type="text"
              value={settings.defaultCta}
              onChange={(e) => updateSettings({ defaultCta: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Box 3: AI Engine Preferences */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Gemini AI Engine
          </h2>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
            <div className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Active AI Model: Gemini 2.5 Flash
            </div>
            <p className="text-slate-400 text-[11px]">
              Fast multimodal reasoning model optimized for YouTube SEO metadata & retention engineering.
            </p>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Default Video Tone</label>
            <select
              value={settings.defaultTone}
              onChange={(e) => updateSettings({ defaultTone: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
            >
              {TONE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Target Audience Blueprint</label>
            <input
              type="text"
              value={settings.targetAudience}
              onChange={(e) => updateSettings({ targetAudience: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Box 4: Reliability & Data Reset */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Reliability & Error Recovery
          </h2>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <div className="text-xs font-bold text-white">Auto-Retry on API Error</div>
              <div className="text-[11px] text-slate-400">Safe retry with exponential backoff on YouTube rate limits</div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoRetryOnFail}
              onChange={(e) => updateSettings({ autoRetryOnFail: e.target.checked })}
              className="w-4 h-4 rounded accent-red-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Max Automatic Retries</label>
            <input
              type="number"
              min={1}
              max={10}
              value={settings.maxRetries}
              onChange={(e) => updateSettings({ maxRetries: parseInt(e.target.value, 10) || 3 })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Data & Queues
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
