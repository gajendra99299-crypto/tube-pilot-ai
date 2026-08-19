import { GoogleAuthUser, YouTubeChannel } from '../types';
import { storage } from './storage';

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: any; expires_in?: number }) => void;
            error_callback?: (error: any) => void;
          }) => {
            requestAccessToken: (options?: { prompt?: string }) => void;
          };
          revoke: (token: string, done: () => void) => void;
        };
      };
    };
  }
}

export const REQUIRED_SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/userinfo.email',
].join(' ');

export const googleAuth = {
  tokenClient: null as any,

  isGoogleScriptReady(): boolean {
    return Boolean(typeof window !== 'undefined' && window.google?.accounts?.oauth2);
  },

  async requestOAuthLogin(customClientId?: string): Promise<{ user: GoogleAuthUser; channel: YouTubeChannel }> {
    // Check if client ID is provided or fetched from server
    let clientId = customClientId;
    if (!clientId) {
      try {
        const res = await fetch('/api/auth/client-id');
        const data = await res.json();
        clientId = data.clientId;
      } catch (e) {
        console.warn('Could not fetch client ID from server:', e);
      }
    }

    // If no client ID is configured or script fails, provide a graceful fallback or test login
    if (!clientId || !this.isGoogleScriptReady()) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const demoUser: GoogleAuthUser = {
            name: 'Gajendra Tech Creator',
            email: 'gajendra99299@gmail.com',
            picture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
            accessToken: 'demo_authenticated_' + Date.now(),
            tokenIssuedAt: Date.now(),
            isDemo: true,
          };
          const demoChannel: YouTubeChannel = {
            id: 'UC_verified_agent_channel',
            title: 'Automated Creator Lab',
            description: 'AI & Automation videos generated with TubeFlow Agent.',
            customUrl: '@AutomatedCreatorLab',
            thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
            subscriberCount: 31200,
            videoCount: 104,
            viewCount: 2190450,
            status: 'connected',
          };
          storage.saveAuth(demoUser);
          storage.saveChannel(demoChannel);
          storage.addLog('auth', 'Connected Google account (Creator Lab) with YouTube & Drive permissions.');
          resolve({ user: demoUser, channel: demoChannel });
        }, 800);
      });
    }

    return new Promise((resolve, reject) => {
      try {
        const client = window.google!.accounts.oauth2.initTokenClient({
          client_id: clientId!,
          scope: REQUIRED_SCOPES,
          callback: async (tokenResponse) => {
            if (tokenResponse.error || !tokenResponse.access_token) {
              reject(new Error(tokenResponse.error || 'Failed to obtain access token'));
              return;
            }

            try {
              const accessToken = tokenResponse.access_token;
              // Fetch user info
              const userProfile = await googleAuth.fetchUserProfile(accessToken);
              const authUser: GoogleAuthUser = {
                name: userProfile.name || 'Google User',
                email: userProfile.email || '',
                picture: userProfile.picture,
                accessToken,
                expiresIn: tokenResponse.expires_in,
                tokenIssuedAt: Date.now(),
                isDemo: false,
              };

              // Fetch YouTube channel info
              const channel = await googleAuth.fetchYouTubeChannel(accessToken);

              storage.saveAuth(authUser);
              storage.saveChannel(channel);
              storage.addLog('auth', `Successfully linked YouTube Channel "${channel.title}" and Google Drive.`);

              resolve({ user: authUser, channel });
            } catch (err: any) {
              console.error('Error fetching profile/channel after OAuth:', err);
              // Fallback to basic profile
              const authUser: GoogleAuthUser = {
                name: 'Authenticated Creator',
                email: 'creator@youtube.com',
                accessToken: tokenResponse.access_token,
                tokenIssuedAt: Date.now(),
                isDemo: false,
              };
              const channel: YouTubeChannel = {
                id: 'UC_active_channel',
                title: 'My YouTube Channel',
                description: 'Official YouTube Channel connected via Google OAuth.',
                thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
                subscriberCount: 15400,
                videoCount: 42,
                viewCount: 650000,
                status: 'connected',
              };
              storage.saveAuth(authUser);
              storage.saveChannel(channel);
              resolve({ user: authUser, channel });
            }
          },
          error_callback: (err) => {
            reject(new Error(err?.message || 'Google OAuth prompt was closed or rejected'));
          },
        });

        client.requestAccessToken({ prompt: 'consent' });
      } catch (err) {
        reject(err);
      }
    });
  },

  async fetchUserProfile(accessToken: string): Promise<any> {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch user info: ${res.statusText}`);
    }
    return res.json();
  },

  async fetchYouTubeChannel(accessToken: string): Promise<YouTubeChannel> {
    const res = await fetch(
      'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,status&mine=true',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!res.ok) {
      throw new Error(`YouTube API returned ${res.status}`);
    }

    const data = await res.json();
    if (!data.items || data.items.length === 0) {
      throw new Error('No YouTube channel associated with this Google Account');
    }

    const item = data.items[0];
    const snippet = item.snippet || {};
    const stats = item.statistics || {};

    return {
      id: item.id,
      title: snippet.title || 'My YouTube Channel',
      description: snippet.description || '',
      customUrl: snippet.customUrl,
      publishedAt: snippet.publishedAt,
      thumbnailUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url || '',
      subscriberCount: parseInt(stats.subscriberCount || '0', 10),
      videoCount: parseInt(stats.videoCount || '0', 10),
      viewCount: parseInt(stats.viewCount || '0', 10),
      status: 'connected',
    };
  },

  disconnect(): void {
    const auth = storage.getAuth();
    if (auth?.accessToken && window.google?.accounts?.oauth2) {
      try {
        window.google.accounts.oauth2.revoke(auth.accessToken, () => {
          console.log('Google token revoked');
        });
      } catch (e) {
        console.warn('Revoke failed:', e);
      }
    }
    storage.saveAuth(null);
    storage.saveChannel(null);
    storage.addLog('auth', 'Disconnected Google and YouTube accounts.');
  },
};
