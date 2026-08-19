import {
  AutomationSettings,
  QueueItem,
  UploadHistoryItem,
  ActivityLog,
  GoogleAuthUser,
  YouTubeChannel,
  AutoFixIssue,
  ProposedCodeFix,
  AppNotification,
} from '../types';
import {
  DEFAULT_TITLE_TEMPLATE,
  DEFAULT_DESCRIPTION_TEMPLATE,
  DEFAULT_TAGS_TEMPLATE,
} from './templateEngine';

const SETTINGS_KEY = 'tubeflow_settings';
const QUEUE_KEY = 'tubeflow_queue';
const HISTORY_KEY = 'tubeflow_history';
const LOGS_KEY = 'tubeflow_logs';
const AUTH_KEY = 'tubeflow_auth';
const CHANNEL_KEY = 'tubeflow_channel';

// Detect browser default timezone safely
const detectedTimeZone = typeof Intl !== 'undefined' && Intl.DateTimeFormat
  ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
  : 'Asia/Kolkata';

export const DEFAULT_SETTINGS: AutomationSettings = {
  enabled: true,
  mode: 'manual_approval',
  selectedFolderId: 'folder_root_videos',
  selectedFolderName: 'My YouTube Video Pipeline',
  frequency: 'daily',
  dailyTime: '19:00',
  timeZone: detectedTimeZone,
  selectedDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  maxVideosPerDay: 1,
  uploadOrder: 'oldest',
  defaultPrivacy: 'private', // Safety default: Private unless explicitly configured
  defaultCategoryId: '28', // Science & Tech
  defaultLanguage: 'en',
  defaultCta: 'Like, comment and subscribe for more videos!',
  defaultTone: 'Engaging & High-Retention',
  targetAudience: 'Content creators, tech enthusiasts, and digital builders',
  defaultHashtags: ['#YouTubeAutomation', '#ContentCreation', '#AIAgent'],
  enableAiMetadata: true,
  titleTemplate: DEFAULT_TITLE_TEMPLATE,
  descriptionTemplate: DEFAULT_DESCRIPTION_TEMPLATE,
  defaultTagsTemplate: DEFAULT_TAGS_TEMPLATE,
  testMode: false,
  enableAiThumbnail: true,
  enableAutoFixAi: true,
  developerAutoFixMode: true,
  autoRetryOnFail: true,
  maxRetries: 3,
  notifyEmail: 'gajendra99299@gmail.com',
  checkIntervalMinutes: 30,
};

export const INITIAL_DEMO_CHANNEL: YouTubeChannel = {
  id: 'UC_demo_creator_hub',
  title: 'NextGen Tech & Automation',
  description: 'Exploring AI agents, automated workflows, and high-impact digital tools.',
  customUrl: '@NextGenTechAgent',
  thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
  subscriberCount: 24850,
  videoCount: 84,
  viewCount: 1420900,
  status: 'connected',
};

export const INITIAL_DEMO_USER: GoogleAuthUser = {
  name: 'Gajendra Creator',
  email: 'gajendra99299@gmail.com',
  picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  accessToken: 'demo_token_authenticated',
  isDemo: true,
};

export const INITIAL_DEMO_HISTORY: UploadHistoryItem[] = [
  {
    id: 'hist_1',
    driveFileId: 'drive_vid_01',
    fileName: 'mastering_ai_agents_2026.mp4',
    fileSize: 482000000,
    youtubeVideoId: 'dQw4w9WgXcQ',
    youtubeVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'How Autonomous AI Agents Are Transforming Automation in 2026',
    descriptionSnippet: 'Discover how modern AI agents automate complex multi-step workflows...',
    tags: ['AI agents', 'Automation', 'Productivity', 'Google Gemini'],
    hashtags: ['#AIAgents', '#Automation2026', '#Gemini'],
    category: 'Science & Technology',
    privacyStatus: 'public',
    uploadedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    views: 4320,
    likes: 382,
    comments: 49,
    status: 'published',
  },
  {
    id: 'hist_2',
    driveFileId: 'drive_vid_02',
    fileName: 'google_drive_api_complete_guide.mp4',
    fileSize: 320000000,
    youtubeVideoId: 'jNQXAC9IVRw',
    youtubeVideoUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    title: 'Google Drive API & Automation Tutorial for Beginners',
    descriptionSnippet: 'Learn how to connect Google Drive to automated pipelines with ease.',
    tags: ['Google Drive API', 'Developer', 'NodeJS', 'OAuth'],
    hashtags: ['#GoogleDrive', '#DevTutorial', '#Code'],
    category: 'Education',
    privacyStatus: 'public',
    uploadedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    views: 8910,
    likes: 720,
    comments: 94,
    status: 'published',
  },
];

export const INITIAL_DEMO_QUEUE: QueueItem[] = [
  {
    id: 'queue_item_1',
    driveFileId: 'drive_vid_03',
    fileName: 'deep_dive_gemini_2_5_models.mp4',
    fileSize: 560000000,
    durationMillis: 1115000,
    videoDuration: '18:35',
    mimeType: 'video/mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&auto=format&fit=crop&q=80',
    status: 'ready_review',
    uploadProgress: 0,
    metadata: {
      primaryTitle: 'Gemini 3.7 Flash: Why This Model Changes Everything for Developers',
      alternativeTitles: {
        catchy: 'I Tested Gemini 3.7 Flash for 7 Days — Here is What Happened!',
        educational: 'Complete Developer Guide to Building with Gemini 3.7 Flash',
        question: 'Is Gemini 3.7 The Fastest AI Model for Real-Time Apps?',
        short: 'Gemini 3.7 Flash Explained Fast',
      },
      description: `In this deep dive, we explore why the newest Gemini 3.7 Flash architecture delivers unmatched multimodal speed and reasoning at fractional latency.\n\n📌 What you will learn in this video:\n00:00 Introduction & Benchmark Reveal\n01:45 Key Architecture Advancements\n03:20 Real-time Video and Audio Processing\n05:10 Live Code Demonstration with Google GenAI SDK\n07:30 Production Cost Analysis & Takeaways\n\n🎯 Relevant Topics: #Gemini #GoogleAI #MachineLearning\n\n💬 Like, comment and subscribe for more high-impact developer tutorials!`,
      shortCaption: 'Exploring the speed, reasoning and developer features of Gemini 3.7 Flash in our latest breakdown!',
      videoSummary: [
        'Detailed latency and benchmark breakdown of Gemini 3.7 Flash',
        'Live demonstration of the Google GenAI TypeScript SDK in production',
        'Practical architectural guidelines for high-throughput AI agents',
      ],
      keywords: [
        'gemini 3.7 flash',
        'google genai sdk',
        'ai automation agent',
        'fastest llm api',
        'multimodal ai tutorial',
        'software development',
      ],
      hashtags: ['#GeminiAI', '#GoogleGenAI', '#SoftwareEngineering', '#TechReview'],
      callToAction: 'Like, comment and subscribe for more videos!',
      category: 'Science & Technology',
      categoryId: '28',
      tags: ['gemini', 'google ai', 'api tutorial', 'developer guide', 'automation'],
      privacyStatus: 'public',
      madeForKids: false,
      language: 'en',
      thumbnailConcept: {
        visualDescription: 'Split screen with glowing neural network brain on left and live terminal code running on right.',
        overlayText: 'INSANE SPEED!',
        colorScheme: 'Electric Blue & Amber Neon',
      },
      aiGeneratedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    scheduledTime: new Date(Date.now() + 86400000).toISOString(),
    retryCount: 0,
    logs: [
      {
        timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString(),
        level: 'info',
        message: 'Discovered in Google Drive folder "My YouTube Video Pipeline" (Duration: 18:35)',
      },
      {
        timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
        level: 'success',
        message: 'Gemini AI generated full title, structured description, keywords and hashtags',
      },
    ],
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'queue_item_2',
    driveFileId: 'drive_vid_04',
    fileName: 'top_10_productivity_automations_macos.mov',
    fileSize: 420000000,
    durationMillis: 532000,
    videoDuration: '08:52',
    mimeType: 'video/quicktime',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&auto=format&fit=crop&q=80',
    status: 'waiting',
    uploadProgress: 0,
    metadata: {
      primaryTitle: 'Top 10 Automated Workflows Every Mac User Needs in 2026',
      alternativeTitles: {
        catchy: '10 Mind-Blowing Automations That Save 15 Hours Every Week!',
        educational: 'How to Automate Your Entire macOS Workflow Step-by-Step',
        question: 'Are You Still Doing These 10 Tasks Manually on Your Mac?',
        short: '10 Must-Have Mac Automations',
      },
      description: `Save hours every week with these 10 powerful automation tricks for macOS.\n\n00:00 The Power of Automation\n01:10 File Organization Agents\n03:15 Smart Keyboard Shortcuts\n05:40 Cloud Sync and Backup\n08:00 Summary & Free Checklist\n\nLike, comment and subscribe for more productivity systems!`,
      shortCaption: '10 game-changing macOS automations to reclaim your productive time this year.',
      videoSummary: [
        '10 step-by-step macOS automation triggers',
        'No-code and script-based file organizers',
        'Tips for maximizing daily focus and output',
      ],
      keywords: ['macos automation', 'productivity tips', 'mac shortcuts', 'workflow hacks'],
      hashtags: ['#Productivity', '#MacOS', '#Workflow', '#MacHacks'],
      callToAction: 'Like, comment and subscribe for more videos!',
      category: 'Howto & Style',
      categoryId: '26',
      tags: ['macos', 'productivity', 'apple', 'shortcuts'],
      privacyStatus: 'public',
      madeForKids: false,
      language: 'en',
      thumbnailConcept: {
        visualDescription: 'MacBook display with neon automated gears and clock turning backwards.',
        overlayText: 'SAVE 15 HRS/WEEK',
        colorScheme: 'Deep Graphite & Vivid Emerald',
      },
      aiGeneratedAt: new Date(Date.now() - 7200000).toISOString(),
    },
    scheduledTime: new Date(Date.now() + 86400000 * 2).toISOString(),
    retryCount: 0,
    logs: [
      {
        timestamp: new Date(Date.now() - 7200000).toLocaleTimeString(),
        level: 'info',
        message: 'Imported from Drive and queued for scheduled publishing',
      },
    ],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export const storage = {
  getSettings(): AutomationSettings {
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AutomationSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },

  getQueue(): QueueItem[] {
    try {
      const data = localStorage.getItem(QUEUE_KEY);
      return data ? JSON.parse(data) : INITIAL_DEMO_QUEUE;
    } catch {
      return INITIAL_DEMO_QUEUE;
    }
  },

  saveQueue(queue: QueueItem[]): void {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    } catch (e) {
      console.error('Failed to save queue:', e);
    }
  },

  getHistory(): UploadHistoryItem[] {
    try {
      const data = localStorage.getItem(HISTORY_KEY);
      return data ? JSON.parse(data) : INITIAL_DEMO_HISTORY;
    } catch {
      return INITIAL_DEMO_HISTORY;
    }
  },

  saveHistory(history: UploadHistoryItem[]): void {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  },

  getLogs(): ActivityLog[] {
    try {
      const data = localStorage.getItem(LOGS_KEY);
      return data
        ? JSON.parse(data)
        : [
            {
              id: 'log_0',
              timestamp: new Date(Date.now() - 1000 * 60 * 15).toLocaleTimeString(),
              type: 'system',
              message: 'TubeFlow AI Agent initialized and ready for automated pipeline.',
            },
            {
              id: 'log_1',
              timestamp: new Date(Date.now() - 1000 * 60 * 10).toLocaleTimeString(),
              type: 'scan',
              message: 'Scanned Drive folder "My YouTube Video Pipeline" — found 2 queued videos.',
            },
            {
              id: 'log_2',
              timestamp: new Date(Date.now() - 1000 * 60 * 5).toLocaleTimeString(),
              type: 'ai',
              message: 'Gemini 2.5 Flash generated optimized SEO metadata for "deep_dive_gemini_2_5_models.mp4".',
            },
          ];
    } catch {
      return [];
    }
  },

  saveLogs(logs: ActivityLog[]): void {
    try {
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
    } catch (e) {
      console.error('Failed to save logs:', e);
    }
  },

  addLog(type: ActivityLog['type'], message: string, details?: string): ActivityLog {
    const logs = this.getLogs();
    const newLog: ActivityLog = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
      details,
    };
    logs.unshift(newLog);
    this.saveLogs(logs);
    return newLog;
  },

  getAuth(): GoogleAuthUser | null {
    try {
      const data = localStorage.getItem(AUTH_KEY);
      return data ? JSON.parse(data) : INITIAL_DEMO_USER;
    } catch {
      return INITIAL_DEMO_USER;
    }
  },

  saveAuth(auth: GoogleAuthUser | null): void {
    try {
      if (auth) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
      } else {
        localStorage.removeItem(AUTH_KEY);
      }
    } catch (e) {
      console.error('Failed to save auth:', e);
    }
  },

  getChannel(): YouTubeChannel | null {
    try {
      const data = localStorage.getItem(CHANNEL_KEY);
      return data ? JSON.parse(data) : INITIAL_DEMO_CHANNEL;
    } catch {
      return INITIAL_DEMO_CHANNEL;
    }
  },

  saveChannel(channel: YouTubeChannel | null): void {
    try {
      if (channel) {
        localStorage.setItem(CHANNEL_KEY, JSON.stringify(channel));
      } else {
        localStorage.removeItem(CHANNEL_KEY);
      }
    } catch (e) {
      console.error('Failed to save channel:', e);
    }
  },

  getAutoFixIssues(): AutoFixIssue[] {
    try {
      const data = localStorage.getItem('tubeflow_autofix_issues');
      if (data) return JSON.parse(data);
      return [
        {
          id: 'fix_01',
          service: 'YouTube Data API',
          severity: 'WARNING',
          message: 'Upload request received 403 quota threshold warning; applied adaptive exponential backoff.',
          rootCause: 'Approaching daily quota rate tier (1,600 units used of 10,000 allowance).',
          recoveryAction: 'Inserted 500ms safety backoff delay and rescheduled non-urgent syncs.',
          isSafeOperation: true,
          recovered: true,
          timestamp: new Date(Date.now() - 1000 * 60 * 45).toLocaleTimeString(),
        },
        {
          id: 'fix_02',
          service: 'Google OAuth',
          severity: 'INFO',
          message: 'OAuth access token near expiry (180s remaining). Seamlessly refreshed via token provider.',
          rootCause: 'Token TTL expiration milestone reached during queue processing.',
          recoveryAction: 'Exchanged refresh token for fresh access token without interrupting pipeline.',
          isSafeOperation: true,
          recovered: true,
          timestamp: new Date(Date.now() - 1000 * 60 * 20).toLocaleTimeString(),
        },
      ];
    } catch {
      return [];
    }
  },

  saveAutoFixIssues(issues: AutoFixIssue[]): void {
    try {
      localStorage.setItem('tubeflow_autofix_issues', JSON.stringify(issues.slice(0, 50)));
    } catch (e) {
      console.error('Failed to save autofix issues:', e);
    }
  },

  addAutoFixIssue(issue: Omit<AutoFixIssue, 'id' | 'timestamp'>): AutoFixIssue {
    const issues = this.getAutoFixIssues();
    const newIssue: AutoFixIssue = {
      ...issue,
      id: 'fix_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString(),
    };
    issues.unshift(newIssue);
    this.saveAutoFixIssues(issues);
    return newIssue;
  },

  getProposedFixes(): ProposedCodeFix[] {
    try {
      const data = localStorage.getItem('tubeflow_proposed_fixes');
      if (data) return JSON.parse(data);
      return [
        {
          id: 'patch_01',
          problem: 'Occasional 503 retry storm when Gemini API experiences burst load during bulk queue imports.',
          rootCause: 'Missing jittered exponential backoff and circuit breaker on Gemini generation helper.',
          affectedFile: 'server/geminiService.ts',
          suggestedFixDiff: `@@ -45,6 +45,12 @@
- const res = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents });
+ const res = await generateWithRetryAndFallback(async () => {
+   return await ai.models.generateContent({ model: 'gemini-2.5-flash', contents });
+ }, { maxRetries: 3, baseDelayMs: 1000, enableFallback: true });`,
          testResult: {
            typeCheck: 'pass',
            lintCheck: 'pass',
            unitTests: 'pass',
            securityCheck: 'pass',
          },
          status: 'pending',
          createdAt: new Date(Date.now() - 1000 * 60 * 30).toLocaleString(),
        },
      ];
    } catch {
      return [];
    }
  },

  saveProposedFixes(fixes: ProposedCodeFix[]): void {
    try {
      localStorage.setItem('tubeflow_proposed_fixes', JSON.stringify(fixes));
    } catch (e) {
      console.error('Failed to save proposed fixes:', e);
    }
  },

  getNotifications(): AppNotification[] {
    try {
      const data = localStorage.getItem('tubeflow_notifications');
      if (data) return JSON.parse(data);
      return [
        {
          id: 'notif_1',
          title: 'Autonomous Scheduler Active',
          message: 'DriveTube AI is actively monitoring your Google Drive folder for scheduled publishing.',
          type: 'info',
          timestamp: new Date(Date.now() - 1000 * 60 * 60).toLocaleTimeString(),
          read: false,
        },
        {
          id: 'notif_2',
          title: 'AutoFix AI Safe Recovery',
          message: 'Successfully refreshed OAuth access token and validated YouTube Data API quota.',
          type: 'success',
          timestamp: new Date(Date.now() - 1000 * 60 * 20).toLocaleTimeString(),
          read: true,
        },
      ];
    } catch {
      return [];
    }
  },

  saveNotifications(notifications: AppNotification[]): void {
    try {
      localStorage.setItem('tubeflow_notifications', JSON.stringify(notifications.slice(0, 50)));
    } catch (e) {
      console.error('Failed to save notifications:', e);
    }
  },

  addNotification(notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): AppNotification {
    const list = this.getNotifications();
    const newNotif: AppNotification = {
      ...notif,
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString(),
      read: false,
    };
    list.unshift(newNotif);
    this.saveNotifications(list);
    return newNotif;
  },

  clearAllData(): void {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(QUEUE_KEY);
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(LOGS_KEY);
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(CHANNEL_KEY);
    localStorage.removeItem('tubeflow_autofix_issues');
    localStorage.removeItem('tubeflow_proposed_fixes');
    localStorage.removeItem('tubeflow_notifications');
  },

  resetAll(): void {
    this.clearAllData();
  },
};
