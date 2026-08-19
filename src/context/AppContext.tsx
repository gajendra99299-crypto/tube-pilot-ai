import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  GoogleAuthUser,
  YouTubeChannel,
  DriveFile,
  DriveFolder,
  QueueItem,
  UploadHistoryItem,
  AutomationSettings,
  ActivityLog,
  VideoMetadata,
} from '../types';
import { storage } from '../services/storage';
import { googleAuth } from '../services/googleAuth';
import { googleDrive, formatDuration } from '../services/googleDrive';
import { automationRunner } from '../services/automationRunner';
import { aiService } from '../services/aiService';

interface AppContextType {
  // Authentication & Channel
  user: GoogleAuthUser | null;
  channel: YouTubeChannel | null;
  loginGoogle: (clientId?: string) => Promise<void>;
  logoutGoogle: () => void;

  // Google Drive & Folders
  folders: DriveFolder[];
  driveFiles: DriveFile[];
  isScanning: boolean;
  selectedFolderId: string;
  selectedFolderName: string;
  selectFolder: (folder: DriveFolder) => void;
  scanDriveFolder: () => Promise<void>;

  // Upload Queue & Pipeline
  queue: QueueItem[];
  history: UploadHistoryItem[];
  isProcessing: boolean;
  activeProcessingItem: QueueItem | null;
  enqueueFile: (file: DriveFile) => Promise<void>;
  batchEnqueueFiles: (files: DriveFile[]) => Promise<void>;
  uploadQueueItem: (id: string) => Promise<boolean>;
  batchUploadReady: () => Promise<void>;
  deleteQueueItem: (id: string) => void;
  retryQueueItem: (id: string) => Promise<void>;
  clearCompleted: () => void;
  updateItemMetadata: (id: string, newMetadata: Partial<VideoMetadata>) => void;

  // Settings & Automation Loop
  settings: AutomationSettings;
  updateSettings: (newSettings: Partial<AutomationSettings>) => void;
  toggleAutomation: () => void;

  // Activity Logs
  logs: ActivityLog[];
  addActivityLog: (type: ActivityLog['type'], message: string, details?: string) => void;

  // UI Modal State
  editingItem: QueueItem | null;
  setEditingItem: (item: QueueItem | null) => void;
  isConnectModalOpen: boolean;
  setIsConnectModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Auth State
  const [user, setUser] = useState<GoogleAuthUser | null>(() => storage.getAuth());
  const [channel, setChannel] = useState<YouTubeChannel | null>(() => storage.getChannel());

  // 2. Settings State
  const [settings, setSettings] = useState<AutomationSettings>(() => storage.getSettings());

  // 3. Queue & History State
  const [queue, setQueue] = useState<QueueItem[]>(() => storage.getQueue());
  const [history, setHistory] = useState<UploadHistoryItem[]>(() => storage.getHistory());
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeProcessingItem, setActiveProcessingItem] = useState<QueueItem | null>(null);

  // 4. Drive Folders & Files
  const [folders, setFolders] = useState<DriveFolder[]>([]);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);

  // 5. Activity Logs
  const [logs, setLogs] = useState<ActivityLog[]>(() => storage.getLogs());

  // 6. UI Modals
  const [editingItem, setEditingItem] = useState<QueueItem | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState<boolean>(false);

  // Sync automation runner state
  useEffect(() => {
    const unsubscribe = automationRunner.subscribe((state) => {
      setQueue(state.queue);
      setHistory(state.history);
      setIsScanning(state.isScanning);
      setIsProcessing(state.isProcessing);
      if (state.activeItem) {
        setActiveProcessingItem(state.activeItem);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Initial load of Drive folders
  useEffect(() => {
    loadFolders();
  }, [user]);

  const loadFolders = async () => {
    try {
      const folderList = await googleDrive.listFolders(user?.accessToken);
      setFolders(folderList);
    } catch (e) {
      console.warn('Could not load folders:', e);
    }
  };

  // Auth Handlers
  const loginGoogle = async (clientId?: string) => {
    try {
      const { user: authUser, channel: ytChannel } = await googleAuth.requestOAuthLogin(clientId);
      setUser(authUser);
      setChannel(ytChannel);
      storage.saveAuth(authUser);
      storage.saveChannel(ytChannel);
      setIsConnectModalOpen(false);
      loadFolders();
    } catch (error: any) {
      console.error('Login error:', error);
      addActivityLog('error', `Authentication error: ${error.message}`);
      throw error;
    }
  };

  const logoutGoogle = () => {
    googleAuth.disconnect();
    setUser(null);
    setChannel(null);
    addActivityLog('auth', 'Logged out and cleared Google authorization.');
  };

  // Activity Log Handler
  const addActivityLog = useCallback((type: ActivityLog['type'], message: string, details?: string) => {
    const newLog = storage.addLog(type, message, details);
    setLogs(storage.getLogs());
  }, []);

  // Drive Handlers
  const selectFolder = (folder: DriveFolder) => {
    const updated = {
      ...settings,
      selectedFolderId: folder.id,
      selectedFolderName: folder.name,
    };
    setSettings(updated);
    storage.saveSettings(updated);
    addActivityLog('scan', `Selected Google Drive source folder: "${folder.name}"`);
  };

  const scanDriveFolder = async () => {
    setIsScanning(true);
    try {
      const result = await automationRunner.triggerManualScan(settings.selectedFolderId);
      const files = await googleDrive.scanFolderForVideos(settings.selectedFolderId, user?.accessToken);
      setDriveFiles(files);
      setQueue(storage.getQueue());
      setHistory(storage.getHistory());
      setLogs(storage.getLogs());
    } finally {
      setIsScanning(false);
    }
  };

  // Queue Operations
  const enqueueFile = async (file: DriveFile) => {
    const currentQueue = storage.getQueue();
    const existing = currentQueue.find((q) => q.driveFileId === file.id);
    if (existing) {
      addActivityLog('scan', `Video "${file.name}" is already present in queue.`);
      return;
    }

    const newItemId = 'queue_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const placeholderMetadata = aiService.generateFallbackMetadata({
      fileName: file.name,
      category: settings.defaultCategoryId,
      customCta: settings.defaultCta,
      tone: settings.defaultTone,
    });

    const durationMillis = file.durationMillis || (file.videoMediaMetadata?.durationMillis ? parseInt(String(file.videoMediaMetadata.durationMillis), 10) : undefined);
    const videoDuration = file.videoDuration || formatDuration(durationMillis);

    const queueItem: QueueItem = {
      id: newItemId,
      driveFileId: file.id,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.mimeType,
      thumbnailUrl: file.thumbnailLink || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
      durationMillis,
      videoDuration,
      status: 'generating_metadata',
      uploadProgress: 0,
      metadata: placeholderMetadata,
      retryCount: 0,
      logs: [
        {
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `Enqueued from Drive folder "${settings.selectedFolderName}"${videoDuration ? ` (Duration: ${videoDuration})` : ''}.`,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    const newQueue = [...currentQueue, queueItem];
    setQueue(newQueue);
    storage.saveQueue(newQueue);
    addActivityLog('scan', `Enqueued "${file.name}" and initialized Gemini AI metadata generation.`);

    // Generate AI metadata in background
    try {
      const fullMetadata = await aiService.generateMetadata({
        fileName: file.name,
        category: settings.defaultCategoryId,
        tone: settings.defaultTone,
        targetAudience: settings.targetAudience,
        customCta: settings.defaultCta,
      });

      const freshQueue = storage.getQueue();
      const idx = freshQueue.findIndex((q) => q.id === newItemId);
      if (idx !== -1) {
        freshQueue[idx].metadata = fullMetadata;
        freshQueue[idx].status = settings.mode === 'automatic' ? 'waiting' : 'ready_review';
        freshQueue[idx].logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'success',
          message: `Gemini AI generated title: "${fullMetadata.primaryTitle}" and complete metadata package.`,
        });
        setQueue(freshQueue);
        storage.saveQueue(freshQueue);
        addActivityLog('ai', `AI generated metadata for "${file.name}": "${fullMetadata.primaryTitle}"`);
      }
    } catch (e: any) {
      console.warn('AI generation error, saved fallback:', e);
    }
  };

  const batchEnqueueFiles = async (files: DriveFile[]) => {
    for (const file of files) {
      await enqueueFile(file);
    }
  };

  const uploadQueueItem = async (id: string): Promise<boolean> => {
    const success = await automationRunner.uploadSingleItem(id);
    setQueue(storage.getQueue());
    setHistory(storage.getHistory());
    setLogs(storage.getLogs());
    return success;
  };

  const batchUploadReady = async () => {
    const readyItems = queue.filter((i) => i.status === 'ready_review' || i.status === 'waiting');
    for (const item of readyItems) {
      await uploadQueueItem(item.id);
    }
  };

  const deleteQueueItem = (id: string) => {
    const newQueue = queue.filter((i) => i.id !== id);
    setQueue(newQueue);
    storage.saveQueue(newQueue);
    addActivityLog('system', 'Removed item from upload queue.');
  };

  const retryQueueItem = async (id: string) => {
    const freshQueue = storage.getQueue();
    const idx = freshQueue.findIndex((q) => q.id === id);
    if (idx !== -1) {
      freshQueue[idx].status = 'ready_review';
      freshQueue[idx].uploadProgress = 0;
      setQueue(freshQueue);
      storage.saveQueue(freshQueue);
      await uploadQueueItem(id);
    }
  };

  const clearCompleted = () => {
    const newQueue = queue.filter((i) => i.status !== 'published');
    setQueue(newQueue);
    storage.saveQueue(newQueue);
    addActivityLog('system', 'Cleared published items from active queue.');
  };

  const updateItemMetadata = (id: string, newMetadata: Partial<VideoMetadata>) => {
    const freshQueue = storage.getQueue();
    const idx = freshQueue.findIndex((q) => q.id === id);
    if (idx !== -1) {
      freshQueue[idx].metadata = {
        ...freshQueue[idx].metadata,
        ...newMetadata,
      };
      freshQueue[idx].logs.push({
        timestamp: new Date().toLocaleTimeString(),
        level: 'info',
        message: 'Metadata customized by user.',
      });
      setQueue(freshQueue);
      storage.saveQueue(freshQueue);
      addActivityLog('ai', `Updated metadata for "${freshQueue[idx].fileName}".`);
    }
  };

  // Settings & Automation Loop
  const updateSettings = (newSettings: Partial<AutomationSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    storage.saveSettings(updated);
    addActivityLog('system', 'Saved automation preferences.');
  };

  const toggleAutomation = () => {
    if (settings.enabled) {
      automationRunner.stopAutomation();
      updateSettings({ enabled: false });
    } else {
      automationRunner.startAutomation();
      updateSettings({ enabled: true });
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        channel,
        loginGoogle,
        logoutGoogle,
        folders,
        driveFiles,
        isScanning,
        selectedFolderId: settings.selectedFolderId,
        selectedFolderName: settings.selectedFolderName,
        selectFolder,
        scanDriveFolder,
        queue,
        history,
        isProcessing,
        activeProcessingItem,
        enqueueFile,
        batchEnqueueFiles,
        uploadQueueItem,
        batchUploadReady,
        deleteQueueItem,
        retryQueueItem,
        clearCompleted,
        updateItemMetadata,
        settings,
        updateSettings,
        toggleAutomation,
        logs,
        addActivityLog,
        editingItem,
        setEditingItem,
        isConnectModalOpen,
        setIsConnectModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
