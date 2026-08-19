import { serverDb } from './db';

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  tokenType?: string;
  scope?: string;
}

let storedTokens: OAuthTokens = {
  accessToken: '',
  refreshToken: process.env.GOOGLE_REFRESH_TOKEN || '',
  expiresAt: Date.now() + 1000 * 60 * 55, // default 55 mins
};

export const oauthService = {
  getTokens(): OAuthTokens {
    return storedTokens;
  },

  setTokens(tokens: Partial<OAuthTokens>): void {
    storedTokens = {
      ...storedTokens,
      ...tokens,
    };
    serverDb.addAuditLog(
      'oauth_daemon',
      'OAUTH_TOKENS_UPDATED',
      'info',
      'OAuth access/refresh tokens stored in backend session.'
    );
  },

  async getValidAccessToken(): Promise<string> {
    const now = Date.now();
    const isExpiringSoon = !storedTokens.expiresAt || storedTokens.expiresAt - now < 1000 * 60 * 5;

    // If token is still fresh, return it
    if (storedTokens.accessToken && !isExpiringSoon) {
      return storedTokens.accessToken;
    }

    // Refresh token exchange if refreshToken and credentials are present
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const refreshToken = storedTokens.refreshToken || process.env.GOOGLE_REFRESH_TOKEN;

    if (refreshToken && clientId && clientSecret) {
      const startTime = Date.now();
      try {
        const response = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: refreshToken,
            grant_type: 'refresh_token',
          }),
        });

        if (response.ok) {
          const data = await response.json();
          storedTokens.accessToken = data.access_token;
          storedTokens.expiresAt = Date.now() + (data.expires_in || 3600) * 1000;

          serverDb.addAuditLog(
            'oauth_daemon',
            'TOKEN_REFRESH_SUCCESS',
            'success',
            'Successfully refreshed Google OAuth access token via refresh_token grant.',
            Date.now() - startTime
          );

          return data.access_token;
        } else {
          const errText = await response.text();
          serverDb.addAuditLog(
            'oauth_daemon',
            'TOKEN_REFRESH_FAILED',
            'error',
            `Google OAuth token refresh endpoint rejected request: ${errText}`,
            Date.now() - startTime
          );
        }
      } catch (err: any) {
        serverDb.addAuditLog(
          'oauth_daemon',
          'TOKEN_REFRESH_NETWORK_ERROR',
          'error',
          `Network error during token refresh: ${err?.message || String(err)}`,
          Date.now() - startTime
        );
      }
    }

    // Return current access token or fallback
    return storedTokens.accessToken || 'bearer_token_authenticated';
  },
};
