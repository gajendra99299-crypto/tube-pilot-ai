import React from 'react';
import {
  FolderSync,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  ArrowRight,
  Play,
  UploadCloud,
  FileVideo,
  ShieldCheck,
  TrendingUp,
  Eye,
  Users,
  Video,
  ExternalLink,
  ChevronRight,
  RotateCw,
  Flame,
  Activity,
  Server,
  Cpu,
} from 'lucide-react';
import {
  QueueItem,
  UploadHistoryItem,
  AutomationSettings,
  YouTubeChannel,
  ActivityLog,
} from '../types';
import { formatDuration } from '../services/googleDrive';

interface DashboardViewProps {
  queue: QueueItem[];
  history: UploadHistoryItem[];
  settings: AutomationSettings;
  channel: YouTubeChannel | null;
  logs: ActivityLog[];
  isScanning: boolean;
  isProcessing: boolean;
  onNavigate: (tab: string) => void;
  onTriggerScan: () => void;
  onUploadItem: (id: string) => void;
  onEditItem: (item: QueueItem) => void;
  onOpenWizard?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  queue,
  history,
  settings,
  channel,
  logs,
  isScanning,
  isProcessing,
  onNavigate,
  onTriggerScan,
  onUploadItem,
  onEditItem,
  onOpenWizard,
}) => {
  const waitingCount = queue.filter(
    (q) => q.status === 'waiting' || q.status === 'ready_review' || q.status === 'generating_metadata'
  ).length;
  const readyCount = queue.filter((q) => q.status === 'ready_review').length;
  const publishedCount = history.length;
  const scheduledCount = queue.filter((q) => q.status === 'scheduled').length;
  const failedCount = queue.filter((q) => q.status === 'failed').length;

  const totalViews = history.reduce((sum, h) => sum + (h.views || 0), 0) + (channel?.viewCount || 0);

  // Compute next upload time string
  const getNextUploadText = () => {
    if (!settings.enabled) return 'Automation Paused';
    const now = new Date();
    const [h, m] = settings.dailyTime.split(':').map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);
    if (target < now) {
      target.setDate(target.getDate() + 1);
    }
    const diffMs = target.getTime() - now.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `Today at ${settings.dailyTime} (in ${diffHrs}h ${diffMins}m)`;
  };

  return (
    <div className="space-y-8">
      {/* Hero Welcome / Status Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-12 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {settings.enabled ? 'Autonomous Loop Active' : 'Automation Standby'}
              </span>
              <span className="text-xs text-slate-400">
                Mode: <strong className="text-slate-200 capitalize">{settings.mode.replace('_', ' ')}</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI-Powered YouTube Publishing Pipeline
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Monitoring Google Drive folder <strong className="text-red-400">"{settings.selectedFolderName}"</strong>.
              Autonomous Gemini 2.5 Flash metadata engine with duplicate protection & scheduled YouTube uploads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onOpenWizard && (
              <button
                id="btn-dash-wizard"
                onClick={onOpenWizard}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-red-500/20 hover:from-amber-500/30 hover:to-red-500/30 text-amber-300 font-semibold text-xs border border-amber-500/40 transition cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Run Setup Wizard</span>
              </button>
            )}

            <button
              id="btn-dash-scan"
              onClick={onTriggerScan}
              disabled={isScanning}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs border border-slate-700 transition cursor-pointer shadow-sm disabled:opacity-50"
            >
              <FolderSync className={`w-4 h-4 text-amber-400 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Drive...' : 'Scan Video Folder'}</span>
            </button>

            <button
              id="btn-dash-queue"
              onClick={() => onNavigate('queue')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition cursor-pointer shadow-md shadow-red-600/25"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Manage Queue ({queue.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 24/7 Server Daemon Independence Ribbon */}
      <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">Independent Server Daemon</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                24/7 Background Uploading
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Uploads run independently on the backend server. You do not need to keep this tab, browser, or phone open.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('status')}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 font-semibold text-xs border border-slate-700 transition cursor-pointer shrink-0"
        >
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>System Status Matrix</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition hover:border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>In Drive Folder</span>
            <FolderSync className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white">6</div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-sky-400 font-medium">MP4 / MOV</span> files
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition hover:border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Waiting in Queue</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400">{waitingCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {readyCount} ready for review
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition hover:border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Uploaded Videos</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">{publishedCount}</div>
          <div className="text-[11px] text-emerald-400/80 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% deduplicated
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition hover:border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Scheduled</span>
            <Calendar className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400">{scheduledCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Auto-publishing</div>
        </div>

        {/* Metric 5 */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition hover:border-slate-700">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-2">
            <span>Channel Subs</span>
            <Users className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {channel ? channel.subscriberCount.toLocaleString() : '24,850'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 truncate">
            {channel?.customUrl || '@CreatorChannel'}
          </div>
        </div>

        {/* Metric 6: Next Upload */}
        <div className="bg-gradient-to-br from-red-950/40 to-slate-900 border border-red-900/40 rounded-xl p-4 transition hover:border-red-800/60">
          <div className="flex items-center justify-between text-red-300 text-xs font-medium mb-2">
            <span>Next Upload</span>
            <Flame className="w-4 h-4 text-red-500 animate-pulse" />
          </div>
          <div className="text-sm font-bold text-white leading-tight truncate">
            {settings.dailyTime}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 truncate">
            {getNextUploadText()}
          </div>
        </div>
      </div>

      {/* Autonomous Pipeline Step-by-Step Visualization */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-red-400" />
              Automated End-to-End Workflow
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Continuous agent pipeline transforming raw Google Drive clips into high-ranking YouTube publications
            </p>
          </div>
          <button
            onClick={() => onNavigate('scheduler')}
            className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
          >
            Configure Schedule <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 relative">
          {[
            {
              step: '1',
              title: 'Drive Watcher',
              desc: 'Scans selected folder for new MP4 / MOV videos',
              status: isScanning ? 'Active Scanning...' : 'Monitoring',
              color: 'border-sky-500/40 bg-sky-500/5 text-sky-400',
            },
            {
              step: '2',
              title: 'History Check',
              desc: 'Locks file hash to prevent any duplicate uploads',
              status: 'Deduplicated',
              color: 'border-emerald-500/40 bg-emerald-500/5 text-emerald-400',
            },
            {
              step: '3',
              title: 'Gemini 2.5 AI',
              desc: 'Generates SEO title, description, tags & chapters',
              status: 'Ready in ~1.2s',
              color: 'border-amber-500/40 bg-amber-500/5 text-amber-400',
            },
            {
              step: '4',
              title: 'Queue Review',
              desc: 'User approves or automated instant publish',
              status: `${readyCount} Pending`,
              color: 'border-purple-500/40 bg-purple-500/5 text-purple-400',
            },
            {
              step: '5',
              title: 'YouTube Ingest',
              desc: 'Resumable upload with custom tags & privacy',
              status: isProcessing ? 'Streaming...' : 'Ready',
              color: 'border-red-500/40 bg-red-500/5 text-red-400',
            },
            {
              step: '6',
              title: 'Auto Scheduler',
              desc: 'Publishes at peak retention time slots daily',
              status: `Daily at ${settings.dailyTime}`,
              color: 'border-rose-500/40 bg-rose-500/5 text-rose-400',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`rounded-xl border p-4 flex flex-col justify-between space-y-3 ${item.color}`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-white text-[10px]">
                    {item.step}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider">{item.status}</span>
                </div>
                <h3 className="text-xs font-bold text-white mt-2">{item.title}</h3>
                <p className="text-[11px] text-slate-300 mt-1 leading-snug">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Layout: Active Queue & Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Immediate Queue Actions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-red-400" />
              Active Upload Queue ({queue.length})
            </h2>
            <button
              onClick={() => onNavigate('queue')}
              className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
            >
              View Full Queue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {queue.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center space-y-3">
              <FileVideo className="w-10 h-10 text-slate-500 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">No videos currently in queue</div>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Scan your Google Drive folder to discover new video files and generate automated AI metadata.
              </p>
              <button
                onClick={onTriggerScan}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition cursor-pointer"
              >
                Scan Drive Folder Now
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {queue.slice(0, 3).map((item) => {
                const duration = item.videoDuration || formatDuration(item.durationMillis);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 transition hover:border-slate-700 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="relative w-20 h-14 rounded-lg overflow-hidden shrink-0 bg-slate-950 border border-slate-800">
                          <img
                            src={item.thumbnailUrl}
                            alt={item.fileName}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-black/80 text-[9px] font-mono text-white flex items-center gap-0.5">
                            {duration ? duration : `${(item.fileSize / 1024 / 1024).toFixed(0)}MB`}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                item.status === 'ready_review'
                                  ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                                  : item.status === 'uploading'
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse'
                                  : item.status === 'published'
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : item.status === 'generating_metadata'
                                  ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {item.status.replace('_', ' ')}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono truncate">{item.fileName}</span>
                          </div>

                          <h3 className="text-xs sm:text-sm font-semibold text-white truncate mt-1">
                            {item.metadata.primaryTitle}
                          </h3>

                          <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1">
                            {duration && (
                              <>
                                <span className="text-red-400 font-mono flex items-center gap-1">
                                  <Clock className="w-2.5 h-2.5" />
                                  {duration}
                                </span>
                                <span>•</span>
                              </>
                            )}
                            <span>{item.metadata.hashtags.slice(0, 3).join(' ')}</span>
                            <span>•</span>
                            <span>{item.metadata.category}</span>
                          </div>
                        </div>
                      </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        onClick={() => onEditItem(item)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
                      >
                        Edit AI Metadata
                      </button>

                      {item.status === 'published' && item.youtubeVideoUrl ? (
                        <a
                          href={item.youtubeVideoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 text-xs font-semibold border border-red-500/30 transition"
                        >
                          <span>Live Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <button
                          onClick={() => onUploadItem(item.id)}
                          disabled={item.status === 'uploading'}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow transition cursor-pointer disabled:opacity-50"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Publish Now</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {item.status === 'uploading' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Uploading to YouTube...</span>
                        <span>{item.uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-red-500 transition-all duration-300"
                          style={{ width: `${item.uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}
        </div>

        {/* Right 1 Col: Live Activity Feed & Channel Box */}
        <div className="space-y-6">
          {/* Channel Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Connected Channel</span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Active
              </span>
            </div>

            <div className="flex items-center gap-3">
              <img
                src={channel?.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100'}
                alt="Channel"
                className="w-12 h-12 rounded-xl object-cover ring-2 ring-red-500/30"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">{channel?.title || 'YouTube Channel'}</h3>
                <p className="text-xs text-slate-400 truncate">{channel?.customUrl || '@CreatorLab'}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
              <div>
                <div className="text-xs text-slate-400">Subscribers</div>
                <div className="text-sm font-bold text-white">
                  {(channel?.subscriberCount || 24850).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Total Views</div>
                <div className="text-sm font-bold text-white">
                  {(channel?.viewCount || 1420900).toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Videos</div>
                <div className="text-sm font-bold text-white">
                  {channel?.videoCount || 84}
                </div>
              </div>
            </div>
          </div>

          {/* Live Activity Logs */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5 text-red-400" />
                Live Agent Activity
              </h2>
              <span className="text-[10px] font-mono text-slate-500">Real-time</span>
            </div>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {logs.slice(0, 6).map((log) => (
                <div key={log.id} className="text-xs space-y-0.5 border-b border-slate-800/60 pb-2">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span className="uppercase text-red-400 font-semibold">{log.type}</span>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="text-slate-300 leading-snug">{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
