import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { SystemStatusView } from './components/SystemStatusView';
import { DriveAutomationView } from './components/DriveAutomationView';
import { YouTubeView } from './components/YouTubeView';
import { UploadQueueView } from './components/UploadQueueView';
import { AiMetadataStudioView } from './components/AiMetadataStudioView';
import { SchedulerView } from './components/SchedulerView';
import { AiAgentView } from './components/AiAgentView';
import { UploadHistoryView } from './components/UploadHistoryView';
import { AiThumbnailStudioView } from './components/AiThumbnailStudioView';
import { AnalyticsView } from './components/AnalyticsView';
import { LogsView } from './components/LogsView';
import { SettingsView } from './components/SettingsView';
import { EditMetadataModal } from './components/EditMetadataModal';
import { ConnectGoogleModal } from './components/ConnectGoogleModal';
import { SetupWizardModal } from './components/SetupWizardModal';

import {
  QueueItem,
  UploadHistoryItem,
  AutomationSettings,
  YouTubeChannel,
  GoogleAuthUser,
  ActivityLog,
  DriveFile,
  VideoMetadata,
} from './types';
import { storage } from './services/storage';
import { automationRunner } from './services/automationRunner';
import { aiService } from './services/aiService';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [settings, setSettings] = useState<AutomationSettings>(storage.getSettings());
  const [queue, setQueue] = useState<QueueItem[]>(storage.getQueue());
  const [history, setHistory] = useState<UploadHistoryItem[]>(storage.getHistory());
  const [logs, setLogs] = useState<ActivityLog[]>(storage.getLogs());
  const [channel, setChannel] = useState<YouTubeChannel | null>(storage.getChannel());
  const [user, setUser] = useState<GoogleAuthUser | null>(storage.getAuth());

  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const [editingItem, setEditingItem] = useState<QueueItem | null>(null);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState<boolean>(false);
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);

  // Subscribe to Automation Runner events
  useEffect(() => {
    const unsubscribe = automationRunner.subscribe((state) => {
      setQueue(state.queue);
      setHistory(state.history);
      setIsScanning(state.isScanning);
      setIsProcessing(state.isProcessing);
      setLogs(storage.getLogs());
    });

    // If settings enabled on launch, start automation
    if (settings.enabled) {
      automationRunner.startAutomation();
    }

    return () => {
      unsubscribe();
    };
  }, []);

  // Update settings handler
  const handleUpdateSettings = (newPartial: Partial<AutomationSettings>) => {
    const updated = { ...settings, ...newPartial };
    setSettings(updated);
    storage.saveSettings(updated);
  };

  // Toggle Master Automation
  const handleToggleAutomation = () => {
    if (settings.enabled) {
      automationRunner.stopAutomation();
      handleUpdateSettings({ enabled: false });
    } else {
      automationRunner.startAutomation();
      handleUpdateSettings({ enabled: true });
    }
  };

  // Trigger Manual Scan
  const handleManualScan = async () => {
    setIsScanning(true);
    try {
      await automationRunner.triggerManualScan();
    } catch (e) {
      console.error(e);
    } finally {
      setIsScanning(false);
      setQueue(storage.getQueue());
      setLogs(storage.getLogs());
    }
  };

  // Enqueue a single file from Drive browser
  const handleEnqueueFile = async (file: DriveFile) => {
    const newItemId = 'queue_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    const initialMeta = aiService.generateFallbackMetadata({
      fileName: file.name,
      category: settings.defaultCategoryId,
      tone: settings.defaultTone,
      customCta: settings.defaultCta,
    });

    const newItem: QueueItem = {
      id: newItemId,
      driveFileId: file.id,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.mimeType,
      thumbnailUrl:
        file.thumbnailLink ||
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
      status: 'generating_metadata',
      uploadProgress: 0,
      metadata: initialMeta,
      retryCount: 0,
      logs: [
        {
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `Imported from Drive. Initializing AI analysis...`,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    const currentQueue = storage.getQueue();
    currentQueue.push(newItem);
    storage.saveQueue(currentQueue);
    setQueue([...currentQueue]);
    storage.addLog('scan', `Added "${file.name}" to queue. Analyzing with Gemini AI...`);
    setActiveTab('queue');

    // Async Gemini Generation
    try {
      const fullMeta = await aiService.generateMetadata({
        fileName: file.name,
        category: settings.defaultCategoryId,
        tone: settings.defaultTone,
        targetAudience: settings.targetAudience,
        customCta: settings.defaultCta,
      });
      const q = storage.getQueue();
      const idx = q.findIndex((x) => x.id === newItemId);
      if (idx !== -1) {
        q[idx].metadata = fullMeta;
        q[idx].status = 'ready_review';
        q[idx].logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'success',
          message: `AI generated title: "${fullMeta.primaryTitle}"`,
        });
        storage.saveQueue(q);
        setQueue([...q]);
        storage.addLog('ai', `AI generated metadata for "${file.name}"`);
      }
    } catch (e: any) {
      console.warn('AI error:', e);
    }
  };

  // Batch enqueue files
  const handleBatchEnqueue = (files: DriveFile[]) => {
    files.forEach((f) => handleEnqueueFile(f));
    setActiveTab('queue');
  };

  // Upload Single Item
  const handleUploadItem = async (itemId: string) => {
    await automationRunner.uploadSingleItem(itemId);
    setQueue(storage.getQueue());
    setHistory(storage.getHistory());
    setLogs(storage.getLogs());
  };

  // Batch Upload All Ready
  const handleBatchUploadReady = async () => {
    const readyItems = queue.filter((q) => q.status === 'ready_review' || q.status === 'waiting');
    for (const item of readyItems) {
      await automationRunner.uploadSingleItem(item.id);
    }
    setQueue(storage.getQueue());
    setHistory(storage.getHistory());
  };

  // Delete from queue
  const handleDeleteItem = (id: string) => {
    const updated = queue.filter((q) => q.id !== id);
    storage.saveQueue(updated);
    setQueue(updated);
  };

  // Retry failed item
  const handleRetryItem = (id: string) => {
    handleUploadItem(id);
  };

  // Clear completed from queue
  const handleClearCompleted = () => {
    const updated = queue.filter((q) => q.status !== 'published');
    storage.saveQueue(updated);
    setQueue(updated);
  };

  // Apply metadata from modal or studio
  const handleApplyMetadata = (itemId: string, metadata: VideoMetadata) => {
    const updated = queue.map((q) => (q.id === itemId ? { ...q, metadata, status: 'ready_review' as const } : q));
    storage.saveQueue(updated);
    setQueue(updated);
    storage.addLog('ai', `Updated metadata for item "${itemId}"`);
  };

  // Clear history
  const handleClearHistory = () => {
    storage.saveHistory([]);
    setHistory([]);
    storage.addLog('system', 'Upload history cleared.');
    setLogs(storage.getLogs());
  };

  const handleClearLogs = () => {
    storage.saveLogs([]);
    setLogs([]);
  };

  // Reset all workspace data
  const handleResetAllData = () => {
    storage.clearAllData();
    window.location.reload();
  };

  // Google Disconnect
  const handleDisconnect = () => {
    setUser(null);
    setChannel(null);
    storage.saveAuth(null);
    storage.saveChannel(null);
  };

  const queueCounts = {
    total: queue.length,
    ready: queue.filter((q) => q.status === 'ready_review').length,
    uploading: queue.filter((q) => q.status === 'uploading').length,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500/30 selection:text-red-200">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        channel={channel}
        user={user}
        queueCount={queueCounts}
        isScanning={isScanning}
        onToggleAutomation={handleToggleAutomation}
        onManualScan={handleManualScan}
        onOpenConnectModal={() => setIsConnectModalOpen(true)}
        onOpenWizardModal={() => setIsWizardOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            queue={queue}
            history={history}
            settings={settings}
            channel={channel}
            logs={logs}
            isScanning={isScanning}
            isProcessing={isProcessing}
            onNavigate={setActiveTab}
            onTriggerScan={handleManualScan}
            onUploadItem={handleUploadItem}
            onEditItem={(item) => setEditingItem(item)}
            onOpenWizard={() => setIsWizardOpen(true)}
          />
        )}

        {activeTab === 'status' && (
          <SystemStatusView
            settings={settings}
            channel={channel}
            user={user}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'drive' && (
          <DriveAutomationView
            settings={settings}
            user={user}
            isScanning={isScanning}
            onUpdateSettings={handleUpdateSettings}
            onTriggerScan={handleManualScan}
            onEnqueueFile={handleEnqueueFile}
            onBatchEnqueue={handleBatchEnqueue}
          />
        )}

        {activeTab === 'youtube' && (
          <YouTubeView
            channel={channel}
            user={user}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
          />
        )}

        {activeTab === 'queue' && (
          <UploadQueueView
            queue={queue}
            isProcessing={isProcessing}
            onUploadItem={handleUploadItem}
            onEditItem={(item) => setEditingItem(item)}
            onDeleteItem={handleDeleteItem}
            onRetryItem={handleRetryItem}
            onBatchUploadReady={handleBatchUploadReady}
            onClearCompleted={handleClearCompleted}
          />
        )}

        {activeTab === 'ai-studio' && (
          <AiMetadataStudioView
            queue={queue}
            onApplyToQueueItem={handleApplyMetadata}
          />
        )}

        {activeTab === 'scheduler' && (
          <SchedulerView
            settings={settings}
            queue={queue}
            onUpdateSettings={handleUpdateSettings}
            onToggleAutomation={handleToggleAutomation}
            onRunNextUploadNow={() => automationRunner.processNextInQueue()}
          />
        )}

        {activeTab === 'agent' && (
          <AiAgentView
            settings={settings}
            channel={channel}
            user={user}
            onUpdateSettings={handleUpdateSettings}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'thumbnails' && (
          <AiThumbnailStudioView queue={queue} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            channel={channel}
            history={history}
          />
        )}

        {activeTab === 'history' && (
          <UploadHistoryView
            history={history}
            onClearHistory={handleClearHistory}
          />
        )}

        {activeTab === 'logs' && (
          <LogsView
            logs={logs}
            onClearLogs={handleClearLogs}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            channel={channel}
            user={user}
            onUpdateSettings={handleUpdateSettings}
            onOpenConnectModal={() => setIsConnectModalOpen(true)}
            onDisconnect={handleDisconnect}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      {/* Edit Metadata Modal */}
      {editingItem && (
        <EditMetadataModal
          item={editingItem}
          isOpen={Boolean(editingItem)}
          onClose={() => setEditingItem(null)}
          onSave={(updated) => handleApplyMetadata(editingItem.id, updated)}
          onPublishNow={(id) => {
            setEditingItem(null);
            handleUploadItem(id);
          }}
        />
      )}

      {/* Connect Google / YouTube OAuth Modal */}
      <ConnectGoogleModal
        isOpen={isConnectModalOpen}
        user={user}
        channel={channel}
        onClose={() => setIsConnectModalOpen(false)}
        onSuccess={(authUser, authChannel) => {
          setUser(authUser);
          setChannel(authChannel);
        }}
        onDisconnect={handleDisconnect}
      />

      {/* 9-Step First Run Setup Wizard Modal */}
      <SetupWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        settings={settings}
        channel={channel}
        user={user}
        onUpdateSettings={handleUpdateSettings}
        onConnectGoogle={() => setIsConnectModalOpen(true)}
        onComplete={() => {
          setSettings(storage.getSettings());
          setActiveTab('scheduler');
        }}
      />
    </div>
  );
}
