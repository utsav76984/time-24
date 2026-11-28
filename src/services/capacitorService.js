import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Keyboard } from '@capacitor/keyboard';

/**
 * 24horc Native Bridge Service
 * Integrates Capacitor features when running as an Android/iOS native app,
 * while safely falling back to no-ops when running in a standard web browser.
 */
class CapacitorService {
  constructor() {
    this.isNative = Capacitor.isNativePlatform();
    this.backListener = null;
  }

  /**
   * Initialize native status bar, keyboard behavior, and Android back button.
   * @param {Function} navigate - React Router navigate function
   * @param {Object} location - React Router location object
   */
  async init(navigate, location) {
    if (!this.isNative) {
      // Running in browser - native APIs not required
      return;
    }

    try {
      // 1. Configure Midnight Black Status Bar
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: '#111116' });
      await StatusBar.setOverlaysWebView({ overlay: false });
    } catch (err) {
      console.warn('[24horc Native] StatusBar configuration warning:', err);
    }

    try {
      // 2. Configure Native Keyboard
      await Keyboard.setAccessoryBarVisible({ isVisible: false });
    } catch (err) {
      console.warn('[24horc Native] Keyboard configuration warning:', err);
    }

    // 3. Register Android Hardware Back Button Handler
    this.setupHardwareBackButton(navigate, location);
  }

  /**
   * Android Hardware Back Button handling:
   * - If on root/dashboard/login, minimize the app instead of closing immediately.
   * - If deeper in navigation stack, go back safely.
   */
  setupHardwareBackButton(navigate, location) {
    if (!this.isNative) return;

    if (this.backListener) {
      this.backListener.remove();
    }

    App.addListener('backButton', ({ canGoBack }) => {
      const pathname = location?.pathname || window.location.pathname;

      // Close open modals or drawers if detected in DOM
      const openModalCloseBtn = document.querySelector('.modal-overlay .modal-close-btn, .app-backdrop');
      if (openModalCloseBtn) {
        openModalCloseBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
      }

      // Root level pages: minimize app
      if (pathname === '/dashboard' || pathname === '/login' || pathname === '/') {
        App.minimizeApp();
      } else if (canGoBack || window.history.length > 1) {
        window.history.back();
      } else {
        navigate('/dashboard');
      }
    }).then((listener) => {
      this.backListener = listener;
    }).catch((err) => {
      console.warn('[24horc Native] Back button listener warning:', err);
    });
  }

  /**
   * Cleanup listeners on unmount
   */
  cleanup() {
    if (this.backListener && typeof this.backListener.remove === 'function') {
      this.backListener.remove();
      this.backListener = null;
    }
  }
}

export const capacitorService = new CapacitorService();
export default capacitorService;
