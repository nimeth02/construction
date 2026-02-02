// Notification Service - Frontend-only implementation
// Ready for backend integration when available

import type { NotificationType } from '@/types';

interface NotificationPreferences {
  pushEnabled: boolean;
  emailEnabled: boolean;
  taskAssigned: boolean;
  taskCompleted: boolean;
  deadlineReminder: boolean;
  reworkRequest: boolean;
  systemAlerts: boolean;
}

const PREFERENCES_KEY = 'levo_notification_preferences';
const PERMISSION_ASKED_KEY = 'levo_notification_permission_asked';

export const defaultPreferences: NotificationPreferences = {
  pushEnabled: true,
  emailEnabled: true,
  taskAssigned: true,
  taskCompleted: true,
  deadlineReminder: true,
  reworkRequest: true,
  systemAlerts: true,
};

export function getNotificationPreferences(): NotificationPreferences {
  try {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    if (stored) {
      return { ...defaultPreferences, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.error('Error reading notification preferences:', e);
  }
  return defaultPreferences;
}

export function saveNotificationPreferences(prefs: Partial<NotificationPreferences>): void {
  try {
    const current = getNotificationPreferences();
    const updated = { ...current, ...prefs };
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving notification preferences:', e);
  }
}

export function hasAskedPermission(): boolean {
  return localStorage.getItem(PERMISSION_ASKED_KEY) === 'true';
}

export function setPermissionAsked(): void {
  localStorage.setItem(PERMISSION_ASKED_KEY, 'true');
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!('Notification' in window)) {
    return 'unsupported';
  }

  setPermissionAsked();
  
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (e) {
    console.error('Error requesting notification permission:', e);
    return 'denied';
  }
}

interface ShowNotificationOptions {
  title: string;
  body: string;
  type: NotificationType;
  tag?: string;
  data?: Record<string, unknown>;
}

const iconMap: Record<NotificationType, string> = {
  task_assigned: '📋',
  task_completed: '✅',
  deadline_reminder: '⏰',
  rework_request: '🔄',
  system: '🔔',
};

export async function showBrowserNotification(options: ShowNotificationOptions): Promise<boolean> {
  const prefs = getNotificationPreferences();
  
  // Check if notifications are enabled and the specific type is allowed
  if (!prefs.pushEnabled) return false;
  
  const typeMap: Record<NotificationType, keyof NotificationPreferences> = {
    task_assigned: 'taskAssigned',
    task_completed: 'taskCompleted',
    deadline_reminder: 'deadlineReminder',
    rework_request: 'reworkRequest',
    system: 'systemAlerts',
  };
  
  const prefKey = typeMap[options.type];
  if (!prefs[prefKey]) return false;

  // Check permission
  if (getNotificationPermission() !== 'granted') return false;

  try {
    // Try to use service worker notification if available
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(options.title, {
        body: options.body,
        icon: '/pwa-icon-192.png',
        badge: '/pwa-icon-192.png',
        tag: options.tag || `levo-${Date.now()}`,
        data: {
          ...options.data,
          type: options.type,
          url: options.data?.url || '/notifications',
        },
        requireInteraction: options.type === 'deadline_reminder' || options.type === 'rework_request',
      });
      return true;
    }
    
    // Fallback to regular Notification API
    const notification = new Notification(options.title, {
      body: `${iconMap[options.type]} ${options.body}`,
      icon: '/pwa-icon-192.png',
      tag: options.tag || `levo-${Date.now()}`,
      data: options.data,
    });

    notification.onclick = () => {
      window.focus();
      if (options.data?.url) {
        window.location.href = options.data.url as string;
      }
      notification.close();
    };

    return true;
  } catch (e) {
    console.error('Error showing notification:', e);
    return false;
  }
}

// Simulate receiving a notification (for demo/testing)
export function triggerTestNotification(type: NotificationType = 'task_assigned'): void {
  const testMessages: Record<NotificationType, { title: string; body: string }> = {
    task_assigned: {
      title: 'New Task Assigned',
      body: 'You have been assigned a new task: "Review project specifications"',
    },
    task_completed: {
      title: 'Task Completed',
      body: 'Task "Foundation Layout" has been marked as complete',
    },
    deadline_reminder: {
      title: 'Deadline Approaching',
      body: 'Task "Submit blueprints" is due in 2 hours',
    },
    rework_request: {
      title: 'Rework Requested',
      body: 'Task "Electrical wiring plan" requires revisions',
    },
    system: {
      title: 'System Update',
      body: 'LevoHub has been updated with new features',
    },
  };

  const message = testMessages[type];
  showBrowserNotification({
    ...message,
    type,
    data: { url: '/notifications' },
  });
}
