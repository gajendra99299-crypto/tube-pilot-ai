import React, { useState } from 'react';
import {
  UploadCloud,
  Sparkles,
  Play,
  Pause,
  RotateCw,
  Trash2,
  Edit3,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileVideo,
  ListFilter,
  Check,
  Calendar,
  ArrowUpDown,
  ShieldAlert,
} from 'lucide-react';
import { QueueItem, QueueItemStatus, UploadQueueOrder } from '../types';
import { formatDuration } from '../services/googleDrive';

interface UploadQueueViewProps {
  queue: QueueItem[];
  isProcessing: boolean;
  onUploadItem: (id: string) => void;
  onEditItem: (item: QueueItem) => void;
  onDeleteItem: (id: string) => void;
  onRetryItem: (id: string) => void;
  onBatchUploadReady: () => void;
  onClearCompleted: () => void;
}

export const UploadQueueView: React.FC<UploadQueueViewProps> = ({
  queue,
  isProcessing,
  onUploadItem,
  onEditItem,
  onDeleteItem,
  onRetryItem,
  onBatchUploadReady,
  onClearCompleted,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [queueOrder, setQueueOrder] = useState<UploadQueueOrder>('oldest');
  const [expandedLogIds, setExpandedLogIds] = useState<Set<string>>(new Set());

  const toggleLogExpand = (id: string) => {
    setExpandedLogIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Sort queue according to selected order
  const sortedQueue = [...queue].sort((a, b) => {
    if (queueOrder === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (queueOrder === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (queueOrder === 'alphabetical') {
      return a.fileName.localeCompare(b.fileName);
    }
    // priority: ready first, then waiting, then scheduled, failed last
    const priorityWeight: Record<string, number> = {
      ready_review: 1,
      generating_metadata: 2,
      waiting: 3,
      scheduled: 4,
      uploading: 5,
      failed: 6,
      published: 7,
    };
    return (priorityWeight[a.status] || 99) - (priorityWeight[b.status] || 99);
  });

  const filteredQueue = sortedQueue.filter((item) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'ready') return item.status === 'ready_review';
    if (filterStatus === 'processing')
      return item.status === 'uploading' || item.status === 'generating_metadata' || item.status === 'scanning';
    if (filterStatus === 'scheduled') return item.status === 'scheduled';
    if (filterStatus === 'published') return item.status === 'published';
    if (filterStatus === 'failed') return item.status === 'failed';
    return true;
  });

  const readyItemsCount = queue.filter((i) => i.status === 'ready_review').length;

  const getStatusBadge = (status: QueueItemStatus) => {
    switch (status) {
      case 'ready_review':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            Ready for Review
          </span>
        );
      case 'generating_metadata':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30 flex items-center gap-1">
            <Sparkles className="w-3 h-3 animate-spin" /> AI Generating
          </span>
        );
      case 'uploading':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <UploadCloud className="w-3 h-3 animate-pulse" /> Uploading
          </span>
        );
      case 'scheduled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
            <Calendar className="w-3 h-3" /> Scheduled
          </span>
        );
      case 'published':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Published
          </span>
        );
      case 'failed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/30 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Failed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400">
            Waiting
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Batch Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-red-500" />
            Upload Queue Pipeline ({queue.length})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time upload queue with idempotency protection (Drive File ID keys). Deleting queue records never affects original Drive or YouTube files.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Queue Ordering Selector */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Order:</span>
            <select
              value={queueOrder}
              onChange={(e) => setQueueOrder(e.target.value as UploadQueueOrder)}
              className="bg-transparent text-white font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="oldest" className="bg-slate-900 text-white">Oldest First (Default)</option>
              <option value="newest" className="bg-slate-900 text-white">Newest First</option>
              <option value="alphabetical" className="bg-slate-900 text-white">Filename A-Z</option>
              <option value="priority" className="bg-slate-900 text-white">Manual / Ready Priority</option>
            </select>
          </div>

          {readyItemsCount > 0 && (
            <button
              onClick={onBatchUploadReady}
              disabled={isProcessing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-600/20 transition cursor-pointer disabled:opacity-50"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Publish All Ready ({readyItemsCount})</span>
            </button>
          )}

          <button
            onClick={onClearCompleted}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-medium border border-slate-700 transition cursor-pointer"
          >
            Clear Published
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'all', label: `All (${queue.length})` },
          { id: 'ready', label: `Ready for Review (${queue.filter((q) => q.status === 'ready_review').length})` },
          { id: 'processing', label: `In Progress (${queue.filter((q) => q.status === 'uploading' || q.status === 'generating_metadata').length})` },
          { id: 'scheduled', label: `Scheduled (${queue.filter((q) => q.status === 'scheduled').length})` },
          { id: 'published', label: `Published (${queue.filter((q) => q.status === 'published').length})` },
          { id: 'failed', label: `Failed (${queue.filter((q) => q.status === 'failed').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              filterStatus === tab.id
                ? 'bg-slate-800 text-red-400 border border-slate-700'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Queue Items */}
      {filteredQueue.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-12 text-center space-y-3">
          <FileVideo className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No items in this view</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Your queue is clean. Scan your Google Drive folder to discover new videos and queue them up.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQueue.map((item) => {
            const isExpanded = expandedLogIds.has(item.id);
            const sizeMb = (item.fileSize / 1024 / 1024).toFixed(0);
            const duration = item.videoDuration || formatDuration(item.durationMillis);

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 transition hover:border-slate-700 space-y-4 shadow-sm"
              >
                {/* Main Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="relative w-28 h-18 sm:w-36 sm:h-22 rounded-xl overflow-hidden shrink-0 bg-slate-950 border border-slate-800">
                      <img
                        src={
                          item.thumbnailUrl ||
                          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80'
                        }
                        alt={item.fileName}
                        className="w-full h-full object-cover"
                      />
                      {duration ? (
                        <>
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/85 text-[10px] font-mono text-slate-300 backdrop-blur-xs">
                            {sizeMb}MB
                          </span>
                          <span className="absolute bottom-1 right-1 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/90 text-[10px] font-mono font-medium text-white shadow-sm backdrop-blur-xs">
                            <Clock className="w-2.5 h-2.5 text-red-400" />
                            {duration}
                          </span>
                        </>
                      ) : (
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                          {sizeMb}MB
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {getStatusBadge(item.status)}
                        <span className="text-xs font-mono text-slate-400 truncate max-w-xs">{item.fileName}</span>
                      </div>

                      <h2 className="text-sm sm:text-base font-bold text-white line-clamp-1">
                        {item.metadata.primaryTitle}
                      </h2>

                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                        {item.metadata.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                        {duration && (
                          <>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-mono text-[11px] border border-slate-700">
                              <Clock className="w-3 h-3 text-red-400" />
                              <span>{duration}</span>
                            </span>
                            <span>•</span>
                          </>
                        )}
                        <span className="text-red-400 font-medium">{item.metadata.hashtags.slice(0, 3).join(' ')}</span>
                        <span>•</span>
                        <span>Privacy: <strong className="text-slate-200 capitalize">{item.metadata.privacyStatus}</strong></span>
                        <span>•</span>
                        <span>Category: <strong className="text-slate-200">{item.metadata.category}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center">
                    <button
                      onClick={() => onEditItem(item)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Metadata</span>
                    </button>

                    {item.status === 'published' && item.youtubeVideoUrl ? (
                      <a
                        href={item.youtubeVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-300 text-xs font-bold border border-red-500/40 transition"
                      >
                        <span>View on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : item.status === 'failed' ? (
                      <button
                        onClick={() => onRetryItem(item.id)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold shadow transition cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Retry Upload</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => onUploadItem(item.id)}
                        disabled={item.status === 'uploading'}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-red-600/20 transition cursor-pointer disabled:opacity-50"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>Publish to YouTube</span>
                      </button>
                    )}

                    <button
                      onClick={() => onDeleteItem(item.id)}
                      title="Remove from queue"
                      className="p-2 rounded-xl bg-slate-800/80 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-800 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Upload Progress Bar if active */}
                {item.status === 'uploading' && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span className="flex items-center gap-2">
                        <UploadCloud className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                        Streaming to YouTube Data API v3...
                      </span>
                      <span className="font-mono font-bold text-amber-400">{item.uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-red-500 transition-all duration-300"
                        style={{ width: `${item.uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Collapsible Execution Logs */}
                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
                  <button
                    onClick={() => toggleLogExpand(item.id)}
                    className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-slate-200 transition cursor-pointer"
                  >
                    <span>Activity Log ({item.logs.length})</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <span className="text-[11px] font-mono text-slate-500">
                    Queued: {new Date(item.createdAt).toLocaleTimeString()}
                  </span>
                </div>

                {isExpanded && (
                  <div className="rounded-xl bg-slate-950 border border-slate-800/80 p-3 space-y-1.5 font-mono text-[11px]">
                    {item.logs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-slate-300">
                        <span className="text-slate-500 shrink-0">{log.timestamp}</span>
                        <span
                          className={`shrink-0 uppercase text-[9px] px-1 py-0.2 rounded ${
                            log.level === 'success'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : log.level === 'error'
                              ? 'bg-red-500/20 text-red-400'
                              : log.level === 'warn'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {log.level}
                        </span>
                        <span className="leading-snug">{log.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
