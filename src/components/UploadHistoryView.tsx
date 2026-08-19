import React, { useState } from 'react';
import {
  History,
  ShieldCheck,
  ExternalLink,
  Search,
  Download,
  Eye,
  ThumbsUp,
  MessageSquare,
  Calendar,
  CheckCircle2,
  Lock,
  FileSpreadsheet,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { UploadHistoryItem } from '../types';

export const UploadHistoryView: React.FC = () => {
  const { history } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredHistory = history.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const exportToJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `tubeflow_upload_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportToCsv = () => {
    const headers = ['Video ID', 'Title', 'File Name', 'YouTube URL', 'Uploaded At', 'Privacy', 'Category'];
    const rows = history.map((h) => [
      h.youtubeVideoId,
      `"${h.title.replace(/"/g, '""')}"`,
      h.fileName,
      h.youtubeVideoUrl,
      h.uploadedAt,
      h.privacyStatus,
      h.category || 'General',
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tubeflow_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <History className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                Upload History & Deduplication Registry
              </h1>
              <p className="text-xs text-slate-400">
                Permanent record of published videos with strict hash locking to ensure zero duplicate uploads.
              </p>
            </div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={exportToCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={exportToJson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Security & Lock Banner */}
      <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
        <div>
          <strong>Duplicate Prevention Engine Active:</strong> Every video file ID and MD5 checksum is saved to this persistent ledger. Even if a video remains in your Google Drive folder, the agent will never re-upload it.
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search published videos by title, filename or tag..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
        />
      </div>

      {/* History Items */}
      {filteredHistory.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-12 text-center space-y-3">
          <History className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No upload history yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Once videos in your queue are published to YouTube, they will be registered here permanently.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 transition hover:border-slate-700 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> ID Locked
                    </span>
                    <span className="text-[11px] font-mono text-slate-300 font-semibold">{item.fileName}</span>
                    <span className="text-[11px] text-slate-500">•</span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      Drive ID: {item.driveFileId || item.id}
                    </span>
                    <span className="text-[11px] text-slate-500">•</span>
                    <span className="text-[10px] font-mono text-red-400 bg-red-950/40 px-2 py-0.5 rounded border border-red-900/40">
                      YT ID: {item.youtubeVideoId}
                    </span>
                    <span className="text-[11px] text-slate-500">•</span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(item.uploadedAt).toLocaleDateString()} at {new Date(item.uploadedAt).toLocaleTimeString()}
                    </span>
                  </div>

                  <h2 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {item.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                    <span className="text-slate-300">
                      Privacy: <strong className="text-slate-100 capitalize">{item.privacyStatus}</strong>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-sky-400" />
                      {(item.views || 0).toLocaleString()} views
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5 text-rose-400" />
                      {(item.likes || 0).toLocaleString()} likes
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                      {(item.comments || 0).toLocaleString()} comments
                    </span>
                  </div>
                </div>

                <div className="shrink-0 self-end sm:self-center">
                  <a
                    href={item.youtubeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-400 font-bold text-xs border border-red-500/30 transition shadow-sm"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Tags & Hashtags pill row */}
              {item.hashtags && item.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/60">
                  {item.hashtags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-slate-950 text-slate-400 text-[10px] font-mono"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
