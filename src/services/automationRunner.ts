import { QueueItem, AutomationSettings, UploadHistoryItem } from '../types';
import { storage } from './storage';
import { googleDrive, formatDuration } from './googleDrive';
import { aiService } from './aiService';
import { youtubeApi } from './youtubeApi';
import confetti from 'canvas-confetti';

export type AutomationCallback = (state: {
  queue: QueueItem[];
  history: UploadHistoryItem[];
  isScanning: boolean;
  isProcessing: boolean;
  activeItem?: QueueItem | null;
}) => void;

class AutomationRunner {
  private isRunning: boolean = false;
  private isScanning: boolean = false;
  private isProcessing: boolean = false;
  private intervalId: any = null;
  private listeners: Set<AutomationCallback> = new Set();

  public subscribe(cb: AutomationCallback) {
    this.listeners.add(cb);
    this.notify();
    return () => this.listeners.delete(cb);
  }

  private notify(activeItem: QueueItem | null = null) {
    const state = {
      queue: storage.getQueue(),
      history: storage.getHistory(),
      isScanning: this.isScanning,
      isProcessing: this.isProcessing,
      activeItem,
    };
    this.listeners.forEach((cb) => cb(state));
  }

  public async triggerManualScan(customFolderId?: string): Promise<{ newFound: number; totalScanned: number }> {
    const settings = storage.getSettings();
    const folderId = customFolderId || settings.selectedFolderId;
    const auth = storage.getAuth();

    this.isScanning = true;
    this.notify();
    storage.addLog('scan', `Scanning Google Drive folder "${settings.selectedFolderName}" for new video uploads...`);

    try {
      const files = await googleDrive.scanFolderForVideos(folderId, auth?.accessToken);
      const queue = storage.getQueue();
      const history = storage.getHistory();
      const existingQueueFileIds = new Set(queue.map((q) => q.driveFileId));
      const existingHistoryFileIds = new Set(history.map((h) => h.driveFileId));

      const newFiles = files.filter(
        (f) => !existingQueueFileIds.has(f.id) && !existingHistoryFileIds.has(f.id) && !f.isAlreadyUploaded
      );

      if (newFiles.length === 0) {
        storage.addLog('scan', 'Scan completed. No new un-uploaded videos found.');
        this.isScanning = false;
        this.notify();
        return { newFound: 0, totalScanned: files.length };
      }

      storage.addLog('scan', `Found ${newFiles.length} new video(s) in Drive. Initializing AI metadata generation...`);

      // Enqueue new videos
      for (const file of newFiles) {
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
              message: `Detected file in Google Drive (${Math.round(file.size / 1024 / 1024)} MB${videoDuration ? ` • ${videoDuration}` : ''}). Added to automated pipeline.`,
            },
          ],
          createdAt: new Date().toISOString(),
        };

        queue.push(queueItem);
        storage.saveQueue(queue);
        this.notify(queueItem);

        // Async generate AI metadata with Gemini
        this.generateAiMetadataForItem(newItemId, file.name, settings);
      }

      this.isScanning = false;
      this.notify();
      return { newFound: newFiles.length, totalScanned: files.length };
    } catch (err: any) {
      storage.addLog('error', `Drive scan encountered an error: ${err.message}`);
      this.isScanning = false;
      this.notify();
      throw err;
    }
  }

  private async generateAiMetadataForItem(itemId: string, fileName: string, settings: AutomationSettings) {
    try {
      const queue = storage.getQueue();
      const itemIndex = queue.findIndex((q) => q.id === itemId);
      if (itemIndex === -1) return;

      const fullMetadata = await aiService.generateMetadata({
        fileName,
        category: settings.defaultCategoryId,
        tone: settings.defaultTone,
        targetAudience: settings.targetAudience,
        customCta: settings.defaultCta,
      });

      // Reload fresh queue
      const freshQueue = storage.getQueue();
      const idx = freshQueue.findIndex((q) => q.id === itemId);
      if (idx !== -1) {
        freshQueue[idx].metadata = fullMetadata;
        freshQueue[idx].status = settings.mode === 'automatic' ? 'waiting' : 'ready_review';
        freshQueue[idx].logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'success',
          message: `Gemini AI successfully crafted SEO Title: "${fullMetadata.primaryTitle}" + description and ${fullMetadata.hashtags.length} hashtags.`,
        });
        storage.saveQueue(freshQueue);
        storage.addLog('ai', `AI generated metadata for "${fileName}": "${fullMetadata.primaryTitle}"`);
        this.notify(freshQueue[idx]);

        // If in automatic mode, trigger process
        if (settings.mode === 'automatic' && settings.enabled) {
          this.processNextInQueue();
        }
      }
    } catch (err: any) {
      const freshQueue = storage.getQueue();
      const idx = freshQueue.findIndex((q) => q.id === itemId);
      if (idx !== -1) {
        freshQueue[idx].status = 'ready_review';
        freshQueue[idx].logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'warn',
          message: `Using fallback metadata generator: ${err.message}`,
        });
        storage.saveQueue(freshQueue);
        this.notify(freshQueue[idx]);
      }
    }
  }

  public async uploadSingleItem(itemId: string): Promise<boolean> {
    const queue = storage.getQueue();
    const itemIndex = queue.findIndex((q) => q.id === itemId);
    if (itemIndex === -1) return false;

    const item = queue[itemIndex];
    const auth = storage.getAuth();

    this.isProcessing = true;
    item.status = 'uploading';
    item.uploadProgress = 0;
    item.logs.push({
      timestamp: new Date().toLocaleTimeString(),
      level: 'info',
      message: 'Starting YouTube publication handshake...',
    });
    storage.saveQueue(queue);
    this.notify(item);
    storage.addLog('upload', `Initiating YouTube upload for "${item.metadata.primaryTitle}"`);

    try {
      const result = await youtubeApi.uploadVideo({
        accessToken: auth?.accessToken,
        item,
        onProgress: (progress) => {
          const q = storage.getQueue();
          const i = q.findIndex((x) => x.id === itemId);
          if (i !== -1) {
            q[i].uploadProgress = progress;
            storage.saveQueue(q);
            this.notify(q[i]);
          }
        },
        onLog: (msg, level = 'info') => {
          const q = storage.getQueue();
          const i = q.findIndex((x) => x.id === itemId);
          if (i !== -1) {
            q[i].logs.push({
              timestamp: new Date().toLocaleTimeString(),
              level,
              message: msg,
            });
            storage.saveQueue(q);
            this.notify(q[i]);
          }
        },
      });

      // Update item to published
      const updatedQueue = storage.getQueue();
      const finalIdx = updatedQueue.findIndex((q) => q.id === itemId);
      if (finalIdx !== -1) {
        updatedQueue[finalIdx].status = 'published';
        updatedQueue[finalIdx].youtubeVideoId = result.videoId;
        updatedQueue[finalIdx].youtubeVideoUrl = result.videoUrl;
        updatedQueue[finalIdx].uploadedAt = result.publishedAt;
        updatedQueue[finalIdx].uploadProgress = 100;
        updatedQueue[finalIdx].logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'success',
          message: `Live on YouTube! Link: ${result.videoUrl}`,
        });
        storage.saveQueue(updatedQueue);

        // Add to history to guarantee never duplicated
        const history = storage.getHistory();
        const newHistoryItem: UploadHistoryItem = {
          id: 'hist_' + Date.now(),
          driveFileId: item.driveFileId,
          fileName: item.fileName,
          fileSize: item.fileSize,
          youtubeVideoId: result.videoId,
          youtubeVideoUrl: result.videoUrl,
          title: item.metadata.primaryTitle,
          descriptionSnippet: item.metadata.description.substring(0, 120) + '...',
          tags: item.metadata.tags,
          hashtags: item.metadata.hashtags,
          category: item.metadata.category,
          privacyStatus: item.metadata.privacyStatus,
          uploadedAt: result.publishedAt,
          views: 0,
          likes: 0,
          comments: 0,
          status: 'published',
        };
        history.unshift(newHistoryItem);
        storage.saveHistory(history);

        storage.addLog('upload', `Successfully published video "${item.metadata.primaryTitle}" to YouTube!`, result.videoUrl);

        // Confetti celebration
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {
          // ignore
        }
      }

      this.isProcessing = false;
      this.notify();
      return true;
    } catch (error: any) {
      console.error('Upload failed:', error);
      const updatedQueue = storage.getQueue();
      const errIdx = updatedQueue.findIndex((q) => q.id === itemId);
      if (errIdx !== -1) {
        updatedQueue[errIdx].status = 'failed';
        updatedQueue[errIdx].errorMessage = error.message || 'Upload failed';
        updatedQueue[errIdx].retryCount += 1;
        updatedQueue[errIdx].logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'error',
          message: `Upload error: ${error.message}`,
        });
        storage.saveQueue(updatedQueue);
        storage.addLog('error', `Failed to upload "${item.fileName}": ${error.message}`);
      }

      this.isProcessing = false;
      this.notify();
      return false;
    }
  }

  public async processNextInQueue(): Promise<void> {
    if (this.isProcessing) return;
    const queue = storage.getQueue();
    const readyItem = queue.find(
      (item) => item.status === 'ready_review' || item.status === 'waiting' || (item.status === 'failed' && item.retryCount < 3)
    );

    if (readyItem) {
      await this.uploadSingleItem(readyItem.id);
    }
  }

  public startAutomation() {
    this.isRunning = true;
    const settings = storage.getSettings();
    settings.enabled = true;
    storage.saveSettings(settings);
    storage.addLog('system', 'YouTube Automation Engine ACTIVATED. Running continuous background checks.');

    // Initial check
    this.triggerManualScan();

    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      if (this.isRunning) {
        this.triggerManualScan();
      }
    }, (settings.checkIntervalMinutes || 15) * 60 * 1000);
  }

  public stopAutomation() {
    this.isRunning = false;
    const settings = storage.getSettings();
    settings.enabled = false;
    storage.saveSettings(settings);
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    storage.addLog('system', 'YouTube Automation Engine PAUSED.');
    this.notify();
  }

  public getStatus() {
    return {
      isRunning: this.isRunning,
      isScanning: this.isScanning,
      isProcessing: this.isProcessing,
    };
  }
}

export const automationRunner = new AutomationRunner();
