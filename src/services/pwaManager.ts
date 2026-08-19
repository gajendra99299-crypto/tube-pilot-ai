// PWA Manager for Android Chrome & Mobile Web App Installation

export interface PWAState {
  isInstallable: boolean;
  isInstalled: boolean;
  isOffline: boolean;
  isStandalone: boolean;
  platform: 'android' | 'ios' | 'desktop' | 'unknown';
}

type PWAStateListener = (state: PWAState) => void;

class PWAManager {
  private deferredPrompt: any = null;
  private listeners: Set<PWAStateListener> = new Set();
  private state: PWAState = {
    isInstallable: false,
    isInstalled: false,
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    isStandalone: false,
    platform: 'unknown',
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.init();
    }
  }

  private init() {
    // 1. Detect platform
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera || '';
    if (/android/i.test(userAgent)) {
      this.state.platform = 'android';
    } else if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
      this.state.platform = 'ios';
    } else {
      this.state.platform = 'desktop';
    }

    // 2. Check if running in standalone mode (installed PWA)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');

    this.state.isStandalone = isStandalone;
    this.state.isInstalled = isStandalone;

    // 3. Listen for Android Chrome beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e: any) => {
      // Prevent standard mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash event so it can be triggered programmatically by user gesture
      this.deferredPrompt = e;
      this.state.isInstallable = true;
      this.notify();
      console.log('[PWA] Captured beforeinstallprompt event for Android Chrome');
    });

    // 4. Listen for successful install
    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.state.isInstallable = false;
      this.state.isInstalled = true;
      this.notify();
      console.log('[PWA] DriveTube AI installed successfully on device');
    });

    // 5. Network status monitoring
    window.addEventListener('online', () => {
      this.state.isOffline = false;
      this.notify();
    });

    window.addEventListener('offline', () => {
      this.state.isOffline = true;
      this.notify();
    });

    // 6. Register Service Worker
    this.registerServiceWorker();
  }

  private registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('[PWA] ServiceWorker registered with scope:', registration.scope);

            // Check for updates
            registration.onupdatefound = () => {
              const installingWorker = registration.installing;
              if (installingWorker) {
                installingWorker.onstatechange = () => {
                  if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    console.log('[PWA] New version of DriveTube AI is available in background');
                  }
                };
              }
            };
          })
          .catch((error) => {
            console.warn('[PWA] ServiceWorker registration failed (safe in dev sandbox):', error);
          });
      });
    }
  }

  public subscribe(listener: PWAStateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener(this.getState()));
  }

  public getState(): PWAState {
    return { ...this.state };
  }

  /**
   * Triggers the native Android Chrome "Add to Home Screen" install dialog.
   * Returns a promise resolving to true if user accepted, false if declined.
   */
  public async promptInstall(): Promise<'accepted' | 'dismissed' | 'unsupported'> {
    if (!this.deferredPrompt) {
      if (this.state.platform === 'ios') {
        return 'unsupported';
      }
      return 'unsupported';
    }

    try {
      // Show the install prompt
      this.deferredPrompt.prompt();
      // Wait for the user to respond to the prompt
      const choiceResult = await this.deferredPrompt.userChoice;
      console.log('[PWA] User response to install prompt:', choiceResult.outcome);

      if (choiceResult.outcome === 'accepted') {
        this.state.isInstallable = false;
        this.deferredPrompt = null;
        this.notify();
        return 'accepted';
      } else {
        return 'dismissed';
      }
    } catch (err) {
      console.error('[PWA] Error during promptInstall:', err);
      return 'dismissed';
    }
  }
}

export const pwaManager = new PWAManager();
