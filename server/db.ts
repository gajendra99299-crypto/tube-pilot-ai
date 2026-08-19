import fs from 'fs';
import path from 'path';

export interface ServerDatabaseSchema {
  jobs: Array<{
    id: string;
    driveFileId: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    status: 'waiting' | 'scheduled' | 'running' | 'completed' | 'failed' | 'retrying';
    attempts: number;
    maxRetries: number;
    scheduledAt: string;
    startedAt?: string;
    completedAt?: string;
    lastError?: string;
    lockToken?: string;
    lockExpiresAt?: string;
    youtubeVideoId?: string;
    youtubeVideoUrl?: string;
    verifiedAt?: string;
    metadata: any;
    createdAt: string;
  }>;
  schedulerState: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'custom';
    dailyTime: string;
    timeZone: string;
    selectedDays: string[];
    maxVideosPerDay: number;
    mode: 'manual_approval' | 'automatic' | 'scheduled';
    selectedFolderId: string;
    selectedFolderName: string;
    lastRunAt: string | null;
    nextRunAt: string | null;
    lastScannedAt: string | null;
  };
  locks: Record<string, { token: string; acquiredAt: string; expiresAt: string; owner: string }>;
  quota: {
    date: string;
    unitsUsedToday: number;
    dailyLimit: number;
    uploadCostPerVideo: number;
  };
  metrics: {
    totalJobsProcessed: number;
    totalJobsFailed: number;
    totalJobsRecovered: number;
    serverStartedAt: string;
    workerHeartbeatAt: string;
  };
  auditLogs: Array<{
    id: string;
    timestamp: string;
    actor: 'server_worker' | 'scheduler_cron' | 'oauth_daemon' | 'autofix_engine' | 'user_interface' | 'cloud_scheduler';
    action: string;
    status: 'success' | 'warning' | 'error' | 'info';
    details: string;
    durationMs?: number;
  }>;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const INITIAL_DB: ServerDatabaseSchema = {
  jobs: [
    {
      id: 'job_sample_01',
      driveFileId: 'drive_file_001',
      fileName: 'YouTube_Automation_Strategy_2026.mp4',
      fileSize: 45200000,
      mimeType: 'video/mp4',
      status: 'scheduled',
      attempts: 0,
      maxRetries: 3,
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
      metadata: {
        primaryTitle: 'How to Automate YouTube Video Uploads with AI (Complete Guide)',
        description: 'Learn how to connect Google Drive to YouTube for fully automated scheduling.\n\n#Automation #YouTube',
        privacyStatus: 'private',
        category: 'Science & Technology',
        categoryId: '28',
        hashtags: ['#YouTubeAutomation', '#AI', '#Tech'],
        tags: ['youtube automation', 'google drive to youtube', 'ai agent'],
        callToAction: 'Subscribe for more automation tutorials!',
        madeForKids: false,
        language: 'en',
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
      id: 'job_sample_02',
      driveFileId: 'drive_file_002',
      fileName: 'Top_10_Productivity_Hacks.mp4',
      fileSize: 32800000,
      mimeType: 'video/mp4',
      status: 'waiting',
      attempts: 0,
      maxRetries: 3,
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 26).toISOString(),
      metadata: {
        primaryTitle: 'Top 10 Productivity Systems That Actually Work',
        description: 'Boost your workflow efficiency with these 10 actionable systems.\n\n#Productivity',
        privacyStatus: 'private',
        category: 'Education',
        categoryId: '27',
        hashtags: ['#Productivity', '#Workflow'],
        tags: ['productivity hacks', 'time management', 'workflow tips'],
        callToAction: 'Like & Subscribe!',
        madeForKids: false,
        language: 'en',
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
  ],
  schedulerState: {
    enabled: true,
    frequency: 'daily',
    dailyTime: '19:00',
    timeZone: 'Asia/Kolkata',
    selectedDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    maxVideosPerDay: 1,
    mode: 'automatic',
    selectedFolderId: 'folder_youtube_pipeline_01',
    selectedFolderName: 'My YouTube Video Pipeline',
    lastRunAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    nextRunAt: new Date(Date.now() + 1000 * 60 * 60 * 2).toISOString(),
    lastScannedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  locks: {},
  quota: {
    date: new Date().toISOString().slice(0, 10),
    unitsUsedToday: 1600,
    dailyLimit: 10000,
    uploadCostPerVideo: 1600,
  },
  metrics: {
    totalJobsProcessed: 4,
    totalJobsFailed: 0,
    totalJobsRecovered: 1,
    serverStartedAt: new Date().toISOString(),
    workerHeartbeatAt: new Date().toISOString(),
  },
  auditLogs: [
    {
      id: 'audit_init_1',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      actor: 'server_worker',
      action: 'SERVER_BOOT_RECOVERY',
      status: 'info',
      details: 'Server background worker initialized. Zero stranded or locked jobs detected in database.',
      durationMs: 4,
    },
    {
      id: 'audit_init_2',
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      actor: 'scheduler_cron',
      action: 'SCHEDULE_EVALUATE',
      status: 'success',
      details: 'Calculated next daily upload window for timezone Asia/Kolkata at 19:00.',
      durationMs: 2,
    },
  ],
};

class ServerDatabase {
  private inMemoryDb: ServerDatabaseSchema;

  constructor() {
    this.inMemoryDb = this.loadFromDisk();
  }

  private ensureDataDir(): void {
    if (!fs.existsSync(DATA_DIR)) {
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      } catch (err) {
        console.warn('Could not create data dir, using in-memory store fallback:', err);
      }
    }
  }

  private loadFromDisk(): ServerDatabaseSchema {
    try {
      this.ensureDataDir();
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
      this.saveToDisk(INITIAL_DB);
      return { ...INITIAL_DB };
    } catch (err) {
      console.warn('Failed to load db.json, initializing default:', err);
      return { ...INITIAL_DB };
    }
  }

  private saveToDisk(data: ServerDatabaseSchema): void {
    try {
      this.ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error writing to db.json:', err);
    }
  }

  public getDb(): ServerDatabaseSchema {
    return this.inMemoryDb;
  }

  public updateDb(updater: (db: ServerDatabaseSchema) => void): ServerDatabaseSchema {
    updater(this.inMemoryDb);
    this.saveToDisk(this.inMemoryDb);
    return this.inMemoryDb;
  }

  public addAuditLog(
    actor: 'server_worker' | 'scheduler_cron' | 'oauth_daemon' | 'autofix_engine' | 'user_interface' | 'cloud_scheduler',
    action: string,
    status: 'success' | 'warning' | 'error' | 'info',
    details: string,
    durationMs?: number
  ): void {
    const entry = {
      id: 'audit_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
      actor,
      action,
      status,
      details,
      durationMs,
    };
    this.updateDb((db) => {
      db.auditLogs.unshift(entry);
      if (db.auditLogs.length > 200) {
        db.auditLogs = db.auditLogs.slice(0, 200);
      }
    });
  }
}

export const serverDb = new ServerDatabase();
