import { DriveFile, DriveFolder } from '../types';
import { storage } from './storage';

export function formatDuration(durationMillis?: number | string, fallbackDuration?: string): string {
  if (fallbackDuration) return fallbackDuration;
  if (!durationMillis) return '';
  const millis = typeof durationMillis === 'string' ? parseInt(durationMillis, 10) : durationMillis;
  if (isNaN(millis) || millis <= 0) return '';
  const totalSeconds = Math.floor(millis / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export const SAMPLE_DRIVE_FOLDERS: DriveFolder[] = [
  { id: 'folder_root_videos', name: 'My YouTube Video Pipeline', itemCount: 6 },
  { id: 'folder_shorts_raw', name: 'Shorts & Vertical Clips (Raw)', itemCount: 12 },
  { id: 'folder_longform_tutorials', name: 'Longform Coding Tutorials', itemCount: 4 },
  { id: 'folder_podcast_edits', name: 'Podcast Highlights 2026', itemCount: 8 },
];

export const SAMPLE_DRIVE_VIDEOS: DriveFile[] = [
  {
    id: 'drive_vid_01',
    name: 'mastering_ai_agents_2026.mp4',
    mimeType: 'video/mp4',
    size: 482000000,
    durationMillis: 874000, // 14:34
    videoDuration: '14:34',
    modifiedTime: new Date(Date.now() - 86400000 * 2).toISOString(),
    thumbnailLink: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80',
    folderId: 'folder_root_videos',
    isAlreadyUploaded: true,
  },
  {
    id: 'drive_vid_02',
    name: 'google_drive_api_complete_guide.mp4',
    mimeType: 'video/mp4',
    size: 320000000,
    durationMillis: 1342000, // 22:22
    videoDuration: '22:22',
    modifiedTime: new Date(Date.now() - 86400000 * 5).toISOString(),
    thumbnailLink: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=300&auto=format&fit=crop&q=80',
    folderId: 'folder_root_videos',
    isAlreadyUploaded: true,
  },
  {
    id: 'drive_vid_03',
    name: 'deep_dive_gemini_2_5_models.mp4',
    mimeType: 'video/mp4',
    size: 560000000,
    durationMillis: 1115000, // 18:35
    videoDuration: '18:35',
    modifiedTime: new Date(Date.now() - 3600000 * 5).toISOString(),
    thumbnailLink: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=300&auto=format&fit=crop&q=80',
    folderId: 'folder_root_videos',
    isAlreadyUploaded: false,
  },
  {
    id: 'drive_vid_04',
    name: 'top_10_productivity_automations_macos.mov',
    mimeType: 'video/quicktime',
    size: 420000000,
    durationMillis: 532000, // 08:52
    videoDuration: '08:52',
    modifiedTime: new Date(Date.now() - 3600000 * 8).toISOString(),
    thumbnailLink: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=300&auto=format&fit=crop&q=80',
    folderId: 'folder_root_videos',
    isAlreadyUploaded: false,
  },
  {
    id: 'drive_vid_05',
    name: 'build_fullstack_ai_app_in_15_minutes.mp4',
    mimeType: 'video/mp4',
    size: 780000000,
    durationMillis: 915000, // 15:15
    videoDuration: '15:15',
    modifiedTime: new Date(Date.now() - 3600000 * 20).toISOString(),
    thumbnailLink: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=300&auto=format&fit=crop&q=80',
    folderId: 'folder_root_videos',
    isAlreadyUploaded: false,
  },
  {
    id: 'drive_vid_06',
    name: 'autonomous_coding_agents_showdown.mkv',
    mimeType: 'video/x-matroska',
    size: 910000000,
    durationMillis: 1680000, // 28:00
    videoDuration: '28:00',
    modifiedTime: new Date(Date.now() - 3600000 * 30).toISOString(),
    thumbnailLink: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=300&auto=format&fit=crop&q=80',
    folderId: 'folder_root_videos',
    isAlreadyUploaded: false,
  },
];

export const googleDrive = {
  async listFolders(accessToken?: string): Promise<DriveFolder[]> {
    if (!accessToken || accessToken.startsWith('demo_')) {
      return SAMPLE_DRIVE_FOLDERS;
    }

    try {
      const q = encodeURIComponent("mimeType = 'application/vnd.google-apps.folder' and trashed = false");
      const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&pageSize=30`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) {
        console.warn('Drive folder fetch failed, falling back to mock folders');
        return SAMPLE_DRIVE_FOLDERS;
      }

      const data = await res.json();
      if (data.files && data.files.length > 0) {
        return [
          { id: 'root', name: 'My Drive (All Files)' },
          ...data.files.map((f: any) => ({
            id: f.id,
            name: f.name,
            modifiedTime: f.modifiedTime,
          })),
        ];
      }
      return [{ id: 'root', name: 'My Drive (All Files)' }, ...SAMPLE_DRIVE_FOLDERS];
    } catch (e) {
      console.warn('Error fetching Drive folders:', e);
      return SAMPLE_DRIVE_FOLDERS;
    }
  },

  async scanFolderForVideos(folderId: string, accessToken?: string): Promise<DriveFile[]> {
    const history = storage.getHistory();
    const uploadedIds = new Set(history.map((h) => h.driveFileId));

    if (!accessToken || accessToken.startsWith('demo_')) {
      // Return matching sample files
      const files = SAMPLE_DRIVE_VIDEOS.map((f) => ({
        ...f,
        isAlreadyUploaded: uploadedIds.has(f.id) || Boolean(f.isAlreadyUploaded),
      }));
      return files;
    }

    try {
      let q = "mimeType contains 'video/' and trashed = false";
      if (folderId && folderId !== 'root') {
        q = `'${folderId}' in parents and mimeType contains 'video/' and trashed = false`;
      }

      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
        q
      )}&fields=files(id,name,mimeType,size,modifiedTime,thumbnailLink,webViewLink,webContentLink,md5Checksum,videoMediaMetadata)&pageSize=50`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) {
        throw new Error(`Drive scan error: ${res.statusText}`);
      }

      const data = await res.json();
      if (data.files && Array.isArray(data.files)) {
        return data.files.map((file: any) => {
          const rawDuration = file.videoMediaMetadata?.durationMillis;
          const durationMillis = rawDuration ? parseInt(String(rawDuration), 10) : undefined;
          const videoDuration = formatDuration(durationMillis);

          return {
            id: file.id,
            name: file.name,
            mimeType: file.mimeType || 'video/mp4',
            size: parseInt(file.size || '0', 10),
            modifiedTime: file.modifiedTime || new Date().toISOString(),
            thumbnailLink: file.thumbnailLink,
            webViewLink: file.webViewLink,
            webContentLink: file.webContentLink,
            md5Checksum: file.md5Checksum,
            videoMediaMetadata: file.videoMediaMetadata,
            durationMillis,
            videoDuration,
            folderId,
            isAlreadyUploaded: uploadedIds.has(file.id),
          };
        });
      }

      return [];
    } catch (error) {
      console.warn('Live drive video scan failed, returning sample videos with updated history status:', error);
      return SAMPLE_DRIVE_VIDEOS.map((f) => ({
        ...f,
        isAlreadyUploaded: uploadedIds.has(f.id),
      }));
    }
  },
};
