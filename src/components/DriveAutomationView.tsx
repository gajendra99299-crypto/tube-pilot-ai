import React, { useState, useEffect } from 'react';
import {
  FolderSync,
  Folder,
  FileVideo,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
  Upload,
  HardDrive,
  Check,
  ShieldCheck,
  PlaySquare,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { DriveFile, DriveFolder, AutomationSettings, GoogleAuthUser } from '../types';
import { googleDrive, formatDuration } from '../services/googleDrive';
import { storage } from '../services/storage';

interface DriveAutomationViewProps {
  settings: AutomationSettings;
  user: GoogleAuthUser | null;
  isScanning: boolean;
  onUpdateSettings: (newSettings: Partial<AutomationSettings>) => void;
  onTriggerScan: () => void;
  onEnqueueFile: (file: DriveFile) => void;
  onBatchEnqueue: (files: DriveFile[]) => void;
}

export const DriveAutomationView: React.FC<DriveAutomationViewProps> = ({
  settings,
  user,
  isScanning,
  onUpdateSettings,
  onTriggerScan,
  onEnqueueFile,
  onBatchEnqueue,
}) => {
  const [folders, setFolders] = useState<DriveFolder[]>([]);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [customFolderName, setCustomFolderName] = useState('');

  // Load folders & scan on mount or folder change
  useEffect(() => {
    loadFoldersAndFiles();
  }, [settings.selectedFolderId]);

  const loadFoldersAndFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const folderList = await googleDrive.listFolders(user?.accessToken);
      setFolders(folderList);

      const videoFiles = await googleDrive.scanFolderForVideos(settings.selectedFolderId, user?.accessToken);
      setFiles(videoFiles);
    } catch (e) {
      console.error('Error loading Drive assets:', e);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSelectFolder = (folder: DriveFolder) => {
    onUpdateSettings({
      selectedFolderId: folder.id,
      selectedFolderName: folder.name,
    });
    storage.addLog('scan', `Selected Google Drive source folder: "${folder.name}"`);
  };

  const handleToggleSelectFile = (fileId: string) => {
    setSelectedFileIds((prev) => {
      const next = new Set(prev);
      if (next.has(fileId)) next.delete(fileId);
      else next.add(fileId);
      return next;
    });
  };

  const handleSelectAllNew = () => {
    const unuploaded = files.filter((f) => !f.isAlreadyUploaded);
    if (selectedFileIds.size === unuploaded.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(unuploaded.map((f) => f.id)));
    }
  };

  const handleBatchAdd = () => {
    const selectedFiles = files.filter((f) => selectedFileIds.has(f.id));
    if (selectedFiles.length > 0) {
      onBatchEnqueue(selectedFiles);
      setSelectedFileIds(new Set());
    }
  };

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Folder Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <FolderSync className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Google Drive Video Source</h1>
              <p className="text-xs text-slate-400">
                Monitored Source: <strong className="text-amber-400">{settings.selectedFolderName}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Folder dropdown */}
          <div className="relative">
            <select
              value={settings.selectedFolderId}
              onChange={(e) => {
                const found = folders.find((f) => f.id === e.target.value);
                if (found) handleSelectFolder(found);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500/40 cursor-pointer"
            >
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  📁 {f.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              onTriggerScan();
              loadFoldersAndFiles();
            }}
            disabled={isScanning || isLoadingFiles}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-md transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isScanning || isLoadingFiles ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning...' : 'Scan Folder Now'}</span>
          </button>
        </div>
      </div>

      {/* Search & Batch Actions Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Drive video files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700"
          />
        </div>

        {/* Batch Operations */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={handleSelectAllNew}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition cursor-pointer"
          >
            Select All New ({files.filter((f) => !f.isAlreadyUploaded).length})
          </button>

          {selectedFileIds.size > 0 && (
            <button
              onClick={handleBatchAdd}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Analyze & Queue Selected ({selectedFileIds.size})</span>
            </button>
          )}
        </div>
      </div>

      {/* Video Files Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFiles.map((file) => {
          const isSelected = selectedFileIds.has(file.id);
          const sizeMb = (file.size / 1024 / 1024).toFixed(0);
          const duration = file.videoDuration || formatDuration(file.durationMillis);

          return (
            <div
              key={file.id}
              className={`rounded-2xl border transition p-4 flex flex-col justify-between space-y-4 ${
                file.isAlreadyUploaded
                  ? 'bg-slate-950/60 border-slate-800/80 opacity-75'
                  : isSelected
                  ? 'bg-slate-900 border-red-500/60 ring-1 ring-red-500/40 shadow-lg'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-3">
                {/* Thumbnail & Select Checkbox */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                  <img
                    src={
                      file.thumbnailLink ||
                      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80'
                    }
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />

                  {/* Format & Size Badge */}
                  <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-black/80 text-[10px] font-bold text-white uppercase font-mono backdrop-blur-sm">
                      {file.name.split('.').pop() || 'MP4'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-black/80 text-[10px] font-mono text-slate-300 backdrop-blur-sm">
                      {sizeMb} MB
                    </span>
                  </div>

                  {/* Duration Badge */}
                  {duration && (
                    <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-black/90 text-[10px] font-mono font-medium text-white shadow-sm backdrop-blur-sm">
                      <Clock className="w-2.5 h-2.5 text-red-400" />
                      <span>{duration}</span>
                    </div>
                  )}

                  {/* Top Status Badges */}
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    {file.isAlreadyUploaded ? (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/90 text-emerald-400 text-[10px] font-bold border border-emerald-500/40 shadow backdrop-blur-md">
                        <ShieldCheck className="w-3 h-3" />
                        Uploaded
                      </span>
                    ) : (
                      <button
                        onClick={() => handleToggleSelectFile(file.id)}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center transition cursor-pointer backdrop-blur-md ${
                          isSelected
                            ? 'bg-red-600 text-white'
                            : 'bg-black/60 text-slate-400 hover:text-white border border-white/20'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Plus className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>

                {/* File Details */}
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-1" title={file.name}>
                    {file.name}
                  </h3>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                    <span>Modified: {new Date(file.modifiedTime).toLocaleDateString()}</span>
                    {file.isAlreadyUploaded ? (
                      <span className="text-emerald-400 font-medium">Duplicate Locked</span>
                    ) : (
                      <span className="text-amber-400 font-medium">Ready for AI</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div>
                {file.isAlreadyUploaded ? (
                  <div className="w-full py-2 rounded-xl bg-slate-900 text-center text-xs font-semibold text-slate-500 border border-slate-800/80 flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Already on YouTube (Protected)</span>
                  </div>
                ) : (
                  <button
                    onClick={() => onEnqueueFile(file)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Add to Queue & Analyze with AI</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredFiles.length === 0 && !isLoadingFiles && (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 p-12 text-center space-y-4">
          <FileVideo className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No video files found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The selected folder doesn't contain any MP4, MOV or MKV videos. Upload videos to your Google Drive folder or select a different folder.
          </p>
          <button
            onClick={onTriggerScan}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-xs font-semibold text-white border border-slate-700 transition cursor-pointer"
          >
            Rescan Folder
          </button>
        </div>
      )}
    </div>
  );
};
