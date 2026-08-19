export interface GoogleAuthUser {
  id?: string;
  name: string;
  email: string;
  picture?: string;
  accessToken: string;
  expiresIn?: number;
  tokenIssuedAt?: number;
  grantedScopes?: string[];
  isDemo?: boolean;
}

export interface YouTubeChannel {
  id: string;
  title: string;
  description: string;
  customUrl?: string;
  publishedAt?: string;
  thumbnailUrl: string;
  bannerUrl?: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
  privacyStatus?: string;
  status: 'active' | 'connected' | 'needs_reauth' | 'disconnected';
}

export interface VideoMediaMetadata {
  durationMillis?: string | number;
  width?: number;
  height?: number;
  aspectRatio?: number;
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  modifiedTime: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
  iconLink?: string;
  md5Checksum?: string;
  folderId?: string;
  isAlreadyUploaded?: boolean;
  videoMediaMetadata?: VideoMediaMetadata;
  durationMillis?: number;
  videoDuration?: string;
}

export interface DriveFolder {
  id: string;
  name: string;
  modifiedTime?: string;
  itemCount?: number;
}

export interface AlternativeTitles {
  catchy: string;
  educational: string;
  question: string;
  short: string;
}

export interface ThumbnailConcept {
  visualDescription: string;
  overlayText: string;
  colorScheme: string;
}

export interface VideoMetadata {
  primaryTitle: string;
  alternativeTitles: AlternativeTitles;
  description: string;
  shortCaption: string;
  videoSummary: string[];
  keywords: string[];
  hashtags: string[];
  callToAction: string;
  category: string;
  categoryId: string;
  tags: string[];
  privacyStatus: 'public' | 'unlisted' | 'private';
  publishAt?: string; // ISO 8601 format e.g. 2026-08-19T19:00:00Z
  madeForKids: boolean;
  language: string;
  thumbnailConcept?: ThumbnailConcept;
  customThumbnailUrl?: string;
  aiGeneratedAt?: string;
}

export type QueueItemStatus =
  | 'waiting'
  | 'scanning'
  | 'generating_metadata'
  | 'ready_review'
  | 'uploading'
  | 'scheduled'
  | 'published'
  | 'failed'
  | 'paused';

export interface QueueLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

export interface QueueItem {
  id: string;
  driveFileId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  thumbnailUrl?: string;
  durationMillis?: number;
  videoDuration?: string;
  status: QueueItemStatus;
  uploadProgress: number; // 0 to 100
  metadata: VideoMetadata;
  youtubeVideoId?: string;
  youtubeVideoUrl?: string;
  scheduledTime?: string;
  uploadedAt?: string;
  errorMessage?: string;
  retryCount: number;
  logs: QueueLog[];
  createdAt: string;
}

export interface UploadHistoryItem {
  id: string;
  driveFileId: string;
  fileName: string;
  fileSize?: number;
  youtubeVideoId: string;
  youtubeVideoUrl: string;
  title: string;
  descriptionSnippet?: string;
  tags?: string[];
  hashtags?: string[];
  category?: string;
  privacyStatus: 'public' | 'unlisted' | 'private';
  uploadedAt: string;
  scheduledTime?: string;
  views?: number;
  likes?: number;
  comments?: number;
  status: 'published' | 'scheduled' | 'unlisted';
}

export type UploadQueueOrder = 'oldest' | 'newest' | 'alphabetical' | 'priority';

export type HealthStatus = 'healthy' | 'warning' | 'critical';

export interface HealthCheckItem {
  id: string;
  name: string;
  category: 'database' | 'oauth' | 'drive' | 'youtube' | 'gemini' | 'scheduler' | 'worker' | 'queue' | 'network';
  status: 'pass' | 'warning' | 'fail';
  message: string;
  latencyMs?: number;
  resolution?: string;
  lastChecked: string;
}

export interface SystemHealthState {
  overall: HealthStatus;
  lastScanTime: string;
  lastError?: string;
  lastRecovery?: string;
  issuesDetectedCount: number;
  issuesFixedCount: number;
  items: HealthCheckItem[];
}

export interface AutoFixIssue {
  id: string;
  service: 'Google OAuth' | 'Google Drive' | 'YouTube Data API' | 'Gemini AI' | 'Database' | 'Scheduler' | 'Background Worker' | 'Network';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  stackTrace?: string;
  rootCause: string;
  recoveryAction: string;
  isSafeOperation: boolean;
  recovered: boolean;
  timestamp: string;
}

export interface ProposedCodeFix {
  id: string;
  problem: string;
  rootCause: string;
  affectedFile: string;
  suggestedFixDiff: string;
  testResult: {
    typeCheck: 'pass' | 'fail';
    lintCheck: 'pass' | 'fail';
    unitTests: 'pass' | 'fail';
    securityCheck: 'pass' | 'fail';
  };
  status: 'pending' | 'applied' | 'rejected' | 'rolled_back';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface AutomationSettings {
  enabled: boolean;
  mode: 'manual_approval' | 'automatic' | 'scheduled';
  selectedFolderId: string;
  selectedFolderName: string;
  frequency: 'daily' | 'weekly' | 'custom';
  dailyTime: string; // "19:00"
  timeZone: string; // "Asia/Kolkata", "America/New_York", etc.
  selectedDays: string[]; // ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  maxVideosPerDay: number;
  uploadOrder: UploadQueueOrder;
  defaultPrivacy: 'public' | 'unlisted' | 'private';
  defaultCategoryId: string;
  defaultLanguage: string;
  defaultCta: string;
  defaultTone: string;
  targetAudience: string;
  defaultHashtags: string[];
  enableAiMetadata: boolean;
  titleTemplate: string;
  descriptionTemplate: string;
  defaultTagsTemplate: string;
  defaultPlaylistId?: string;
  testMode: boolean;
  enableAiThumbnail: boolean;
  enableAutoFixAi: boolean;
  developerAutoFixMode: boolean;
  autoRetryOnFail: boolean;
  maxRetries: number;
  notifyEmail: string;
  checkIntervalMinutes: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'scan' | 'ai' | 'upload' | 'schedule' | 'error' | 'auth' | 'system';
  message: string;
  details?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: 'server_worker' | 'scheduler_cron' | 'oauth_daemon' | 'autofix_engine' | 'user_interface' | 'cloud_scheduler';
  action: string;
  status: 'success' | 'warning' | 'error' | 'info';
  details: string;
  durationMs?: number;
}

export interface BackendJob {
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
  metadata: VideoMetadata;
  createdAt: string;
}

export interface ServerSystemStatus {
  backend: {
    status: 'online' | 'offline';
    port: number;
    uptimeSeconds: number;
    memoryUsageMb: number;
    nodeVersion: string;
    timestamp: string;
    latencyMs: number;
    platform: string;
  };
  scheduler: {
    status: 'running' | 'stopped';
    intervalSeconds: number;
    lastRunAt: string | null;
    nextRunAt: string | null;
    timezone: string;
    activeDays: string[];
    dailyTime: string;
    maxVideosPerDay: number;
    mode: string;
  };
  worker: {
    status: 'running' | 'idle' | 'stopped';
    isProcessing: boolean;
    currentJobId: string | null;
    currentJobTitle: string | null;
    lockToken: string | null;
    lockExpiresAt: string | null;
    heartbeatAt: string;
    totalJobsProcessed: number;
    totalJobsFailed: number;
    totalJobsRecovered: number;
  };
  drive: {
    status: 'connected' | 'disconnected' | 'needs_reauth';
    selectedFolderId: string;
    selectedFolderName: string;
    lastScanAt: string | null;
    discoveredCount: number;
  };
  youtube: {
    status: 'connected' | 'disconnected' | 'needs_reauth';
    channelTitle: string;
    channelId: string;
    customUrl?: string;
    quotaUnitsUsedToday: number;
    quotaDailyLimit: number;
    defaultPrivacy: string;
  };
  queue: {
    total: number;
    waiting: number;
    ready: number;
    scheduled: number;
    running: number;
    completed: number;
    failed: number;
  };
  cloudHosting: {
    environment: 'cloud_run' | 'standard_node' | 'serverless';
    scaleToZeroRisk: boolean;
    recommendedArchitecture: string;
    cloudSchedulerEndpoint: string;
    cronSecretConfigured: boolean;
  };
}

export const TIME_ZONES = [
  { id: 'Asia/Kolkata', label: 'Asia/Kolkata (IST +5:30) - Mumbai, New Delhi' },
  { id: 'America/New_York', label: 'America/New_York (EST/EDT -5:00/-4:00) - Eastern Time' },
  { id: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT -8:00/-7:00) - Pacific Time' },
  { id: 'America/Chicago', label: 'America/Chicago (CST/CDT -6:00/-5:00) - Central Time' },
  { id: 'Europe/London', label: 'Europe/London (GMT/BST +0:00/+1:00) - London' },
  { id: 'Europe/Paris', label: 'Europe/Paris (CET/CEST +1:00/+2:00) - Paris, Berlin' },
  { id: 'Asia/Dubai', label: 'Asia/Dubai (GST +4:00) - Dubai' },
  { id: 'Asia/Singapore', label: 'Asia/Singapore (SGT +8:00) - Singapore, Hong Kong' },
  { id: 'Asia/Tokyo', label: 'Asia/Tokyo (JST +9:00) - Tokyo' },
  { id: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT +10:00/+11:00) - Sydney' },
  { id: 'UTC', label: 'UTC (Coordinated Universal Time)' },
];

export const YOUTUBE_CATEGORIES = [
  { id: '1', name: 'Film & Animation' },
  { id: '2', name: 'Autos & Vehicles' },
  { id: '10', name: 'Music' },
  { id: '15', name: 'Pets & Animals' },
  { id: '17', name: 'Sports' },
  { id: '19', name: 'Travel & Events' },
  { id: '20', name: 'Gaming' },
  { id: '22', name: 'People & Blogs' },
  { id: '23', name: 'Comedy' },
  { id: '24', name: 'Entertainment' },
  { id: '25', name: 'News & Politics' },
  { id: '26', name: 'Howto & Style' },
  { id: '27', name: 'Education' },
  { id: '28', name: 'Science & Technology' },
  { id: '29', name: 'Nonprofits & Activism' },
];

export const TONE_OPTIONS = [
  'Engaging & High-Retention',
  'Educational & Authoritative',
  'Exciting & Energetic',
  'Casual & Conversational',
  'Professional & Corporate',
  'Storytelling & Cinematic',
  'Tech & Analytical',
  'Humorous & Entertaining',
];

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'id', name: 'Indonesian' },
];
