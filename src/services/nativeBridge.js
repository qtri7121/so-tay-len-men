import { Capacitor } from '@capacitor/core';
import { Clipboard } from '@capacitor/clipboard';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';

export function isNativePlatform() {
  return Capacitor.isNativePlatform();
}

export async function copyToClipboard(text) {
  try {
    if (isNativePlatform()) {
      await Clipboard.write({ string: text });
      return true;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {
    // Fallback below
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch (_) {
    return false;
  }
}

export async function setThemeStatusBar(theme) {
  if (!isNativePlatform()) return;
  try {
    const color = theme === 'kefir' ? '#0c4a6e' : '#78350f';
    await StatusBar.setBackgroundColor({ color });
    await StatusBar.setStyle({ style: Style.Dark });
  } catch (_) {
    // Ignore on unsupported devices
  }
}

export async function scheduleReminderNotification({ id, title, body, triggerAtMs }) {
  if (!isNativePlatform()) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch (_) {
        // Ignore
      }
    }
    return { native: false };
  }

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') {
        return { native: false, denied: true };
      }
    }
    await LocalNotifications.schedule({
      notifications: [
        {
          id,
          title,
          body,
          schedule: { at: new Date(triggerAtMs), allowWhileIdle: true },
          smallIcon: 'ic_stat_icon_config_sample'
        }
      ]
    });
    return { native: true };
  } catch (_) {
    return { native: false };
  }
}

export async function cancelReminderNotification(id) {
  if (!isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id }] });
  } catch (_) {
    // Ignore
  }
}
