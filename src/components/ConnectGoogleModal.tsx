import React, { useState } from 'react';
import {
  X,
  Youtube,
  FolderSync,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { GoogleAuthUser, YouTubeChannel } from '../types';
import { googleAuth } from '../services/googleAuth';

interface ConnectGoogleModalProps {
  isOpen: boolean;
  user: GoogleAuthUser | null;
  channel: YouTubeChannel | null;
  onClose: () => void;
  onSuccess: (user: GoogleAuthUser, channel: YouTubeChannel) => void;
  onDisconnect: () => void;
}

export const ConnectGoogleModal: React.FC<ConnectGoogleModalProps> = ({
  isOpen,
  user,
  channel,
  onClose,
  onSuccess,
  onDisconnect,
}) => {
  if (!isOpen) return null;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOAuthConnect = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await googleAuth.requestOAuthLogin();
      onSuccess(result.user, result.channel);
      onClose();
    } catch (err: any) {
      console.error('OAuth connection error:', err);
      setError(err.message || 'Authentication was cancelled or could not be completed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-md shadow-red-500/30">
              <Youtube className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Google & YouTube OAuth</h2>
              <p className="text-xs text-slate-400">Secure Least-Privilege API Authentication</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* If already connected */}
        {channel ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Connected & Authorized
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {user?.isDemo ? 'Sandbox Mode' : 'OAuth Active'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={channel.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100'}
                  alt={channel.title}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-red-500/40"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white truncate">{channel.title}</h3>
                  <p className="text-xs text-slate-400 truncate">{user?.email || channel.customUrl}</p>
                  <p className="text-[11px] text-slate-500">
                    {channel.subscriberCount.toLocaleString()} subscribers • {channel.videoCount} videos
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  onDisconnect();
                  onClose();
                }}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-400 border border-red-500/30 text-xs font-bold transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Disconnect Channel</span>
              </button>

              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Connect Options */
          <div className="space-y-5">
            {/* Scopes Overview */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Permissions Requested:
              </span>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
                  <FolderSync className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white">Google Drive Read-Only:</strong> Scan and stream video files from your chosen folder.
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
                  <Youtube className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white">YouTube Data Upload:</strong> Publish videos with SEO titles, descriptions, and schedule settings.
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-800 text-red-300 text-xs leading-relaxed">
                {error}
              </div>
            )}

            {/* Privacy notice */}
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>We never store your Google passwords. Tokens are encrypted.</span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleOAuthConnect}
                disabled={isLoading}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm shadow-xl shadow-red-600/30 transition flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
              >
                <Youtube className="w-5 h-5" />
                <span>{isLoading ? 'Connecting to Google...' : 'Sign in with Google OAuth'}</span>
              </button>

              <button
                onClick={handleOAuthConnect}
                className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Quick Connect / Creator Lab Mode</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
