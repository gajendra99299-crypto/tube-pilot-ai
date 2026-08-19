import React, { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Download,
  Trash2,
  Filter,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Sparkles,
  FolderSync,
  UploadCloud,
  Clock,
  Key,
  Terminal,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { ActivityLog } from '../types';
import { storage } from '../services/storage';

interface LogsViewProps {
  logs: ActivityLog[];
  onClearLogs?: () => void;
}

export const LogsView: React.FC<LogsViewProps> = ({ logs, onClearLogs }) => {
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const logTypes = [
    { id: 'all', label: 'All Logs', count: logs.length },
    { id: 'scan', label: 'Drive Scan', count: logs.filter((l) => l.type === 'scan').length },
    { id: 'ai', label: 'Gemini AI', count: logs.filter((l) => l.type === 'ai').length },
    { id: 'upload', label: 'YouTube Upload', count: logs.filter((l) => l.type === 'upload').length },
    { id: 'schedule', label: 'Scheduler', count: logs.filter((l) => l.type === 'schedule').length },
    { id: 'auth', label: 'Auth & OAuth', count: logs.filter((l) => l.type === 'auth').length },
    { id: 'error', label: 'Errors', count: logs.filter((l) => l.type === 'error').length },
    { id: 'system', label: 'System', count: logs.filter((l) => l.type === 'system').length },
  ];

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesType = selectedType === 'all' || log.type === selectedType;
      const matchesSearch =
        searchQuery.trim() === '' ||
        log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.details && log.details.toLowerCase().includes(searchQuery.toLowerCase())) ||
        log.timestamp.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [logs, selectedType, searchQuery]);

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `tubeflow_logs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportTXT = () => {
    const textContent = logs
      .map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.message} ${l.details ? `\nDetails: ${l.details}` : ''}`)
      .join('\n\n');
    const dataStr = 'data:text/plain;charset=utf-8,' + encodeURIComponent(textContent);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `tubeflow_logs_${new Date().toISOString().slice(0, 10)}.txt`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyLog = (log: ActivityLog) => {
    navigator.clipboard.writeText(`[${log.timestamp}] [${log.type}] ${log.message}`);
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'scan':
        return <FolderSync className="w-3.5 h-3.5 text-sky-400" />;
      case 'ai':
        return <Sparkles className="w-3.5 h-3.5 text-purple-400" />;
      case 'upload':
        return <UploadCloud className="w-3.5 h-3.5 text-emerald-400" />;
      case 'schedule':
        return <Clock className="w-3.5 h-3.5 text-amber-400" />;
      case 'auth':
        return <Key className="w-3.5 h-3.5 text-blue-400" />;
      case 'error':
        return <AlertCircle className="w-3.5 h-3.5 text-rose-400" />;
      default:
        return <Info className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'scan':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'ai':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'upload':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'schedule':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'auth':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'error':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-slate-800 text-slate-200 border border-slate-700">
            <Terminal className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">System & Activity Logs</h1>
            <p className="text-xs text-slate-400">
              Audit trail of Drive scans, Gemini AI metadata generations, YouTube uploads, and scheduler runs
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-xs font-semibold text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handleExportTXT}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-xs font-semibold text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export TXT</span>
          </button>
          {onClearLogs && (
            <button
              onClick={onClearLogs}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-850 hover:bg-rose-950/40 text-xs font-semibold text-rose-400 border border-slate-700 hover:border-rose-500/40 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Logs</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search logs by message, keyword or timestamp..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="text-xs text-slate-400 font-mono self-end md:self-center">
            Showing <strong className="text-slate-200">{filteredLogs.length}</strong> of {logs.length} events
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
          {logTypes.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedType(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                selectedType === t.id
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                  selectedType === t.id ? 'bg-red-700 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Log Feed Table / List */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {filteredLogs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Terminal className="w-10 h-10 text-slate-600 mx-auto" />
            <div className="text-sm font-semibold text-slate-300">No matching log records found</div>
            <p className="text-xs text-slate-400">
              Try adjusting your search query or switching to another category.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 font-mono text-xs">
            {filteredLogs.map((log) => {
              const isCopied = copiedId === log.id;
              return (
                <div
                  key={log.id}
                  className="p-4 hover:bg-slate-850/60 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="text-slate-500 text-[11px] shrink-0 pt-0.5">{log.timestamp}</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border uppercase shrink-0 ${getTypeBadge(
                        log.type
                      )}`}
                    >
                      {getTypeIcon(log.type)}
                      {log.type}
                    </span>
                    <div className="min-w-0">
                      <p className="text-slate-200 font-sans text-xs leading-relaxed break-words">{log.message}</p>
                      {log.details && (
                        <div className="mt-1 text-[11px] text-slate-400 font-mono bg-slate-950/80 p-2 rounded border border-slate-800/80">
                          {log.details}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center opacity-0 group-hover:opacity-100 transition">
                    <button
                      onClick={() => handleCopyLog(log)}
                      title="Copy log entry"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
