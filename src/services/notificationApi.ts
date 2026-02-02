/**
 * Backend-Ready Notification API Service
 * 
 * These functions are prepared for backend integration.
 * Currently they use localStorage as a mock, but can be easily
 * connected to real API endpoints.
 */

import { toast } from 'sonner';

// Types for push subscription
interface PushSubscriptionPayload {
  userId: string;
  subscription: {
    endpoint: string;
    keys: {
      p256dh: string;
      auth: string;
    };
  };
}

interface Notification {
  id: string;
  type: 'task_assigned' | 'task_completed' | 'deadline_reminder' | 'rework_request' | 'system_alert';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

// Base API URL - replace with actual backend URL when ready
const API_BASE_URL = '/api';

/**
 * Register push subscription with backend
 * POST /api/notifications/subscribe
 */
export async function registerPushSubscription(payload: PushSubscriptionPayload): Promise<boolean> {
  try {
    // Backend-ready: Replace with actual API call
    // const response = await fetch(`${API_BASE_URL}/notifications/subscribe`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload),
    // });
    // return response.ok;

    // Mock implementation - store locally
    const subscriptions = JSON.parse(localStorage.getItem('push_subscriptions') || '[]');
    subscriptions.push(payload);
    localStorage.setItem('push_subscriptions', JSON.stringify(subscriptions));
    console.log('[NotificationAPI] Push subscription registered:', payload.subscription.endpoint);
    return true;
  } catch (error) {
    console.error('[NotificationAPI] Failed to register subscription:', error);
    return false;
  }
}

/**
 * Unsubscribe from push notifications
 * POST /api/notifications/unsubscribe
 */
export async function unsubscribePush(userId: string, endpoint: string): Promise<boolean> {
  try {
    // Backend-ready: Replace with actual API call
    // const response = await fetch(`${API_BASE_URL}/notifications/unsubscribe`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ userId, endpoint }),
    // });
    // return response.ok;

    // Mock implementation
    const subscriptions = JSON.parse(localStorage.getItem('push_subscriptions') || '[]');
    const filtered = subscriptions.filter((s: PushSubscriptionPayload) => s.subscription.endpoint !== endpoint);
    localStorage.setItem('push_subscriptions', JSON.stringify(filtered));
    console.log('[NotificationAPI] Push subscription removed:', endpoint);
    return true;
  } catch (error) {
    console.error('[NotificationAPI] Failed to unsubscribe:', error);
    return false;
  }
}

/**
 * Fetch notifications for current user
 * GET /api/notifications
 */
export async function fetchNotifications(): Promise<Notification[]> {
  try {
    // Backend-ready: Replace with actual API call
    // const response = await fetch(`${API_BASE_URL}/notifications`, {
    //   headers: { 'Authorization': `Bearer ${getAuthToken()}` },
    // });
    // return response.json();

    // Mock implementation - return stored notifications
    const notifications = JSON.parse(localStorage.getItem('user_notifications') || '[]');
    return notifications;
  } catch (error) {
    console.error('[NotificationAPI] Failed to fetch notifications:', error);
    return [];
  }
}

/**
 * Mark notification as read
 * PUT /api/notifications/{id}/read
 */
export async function markNotificationAsRead(notificationId: string): Promise<boolean> {
  try {
    // Backend-ready: Replace with actual API call
    // const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
    //   method: 'PUT',
    //   headers: { 'Authorization': `Bearer ${getAuthToken()}` },
    // });
    // return response.ok;

    // Mock implementation
    const notifications = JSON.parse(localStorage.getItem('user_notifications') || '[]');
    const updated = notifications.map((n: Notification) => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    localStorage.setItem('user_notifications', JSON.stringify(updated));
    return true;
  } catch (error) {
    console.error('[NotificationAPI] Failed to mark as read:', error);
    return false;
  }
}

/**
 * Get unread notification count
 * GET /api/notifications/unread-count
 */
export async function getUnreadCount(): Promise<number> {
  try {
    // Backend-ready: Replace with actual API call
    // const response = await fetch(`${API_BASE_URL}/notifications/unread-count`, {
    //   headers: { 'Authorization': `Bearer ${getAuthToken()}` },
    // });
    // const data = await response.json();
    // return data.count;

    // Mock implementation
    const notifications = JSON.parse(localStorage.getItem('user_notifications') || '[]');
    return notifications.filter((n: Notification) => !n.read).length;
  } catch (error) {
    console.error('[NotificationAPI] Failed to get unread count:', error);
    return 0;
  }
}

/**
 * Create a push subscription and register with backend
 */
export async function createAndRegisterPushSubscription(userId: string): Promise<PushSubscription | null> {
  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Get VAPID public key from environment or backend
    // Backend-ready: Fetch this from your backend
    const vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY_HERE';
    
    // For demo purposes, we'll create a mock subscription
    // In production, use actual VAPID key:
    // const subscription = await registration.pushManager.subscribe({
    //   userVisibleOnly: true,
    //   applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    // });

    // Mock subscription for demo
    const mockSubscription = {
      endpoint: `https://push.example.com/${Date.now()}`,
      keys: {
        p256dh: 'mock-p256dh-key',
        auth: 'mock-auth-key',
      },
    };

    // Register with backend
    await registerPushSubscription({
      userId,
      subscription: mockSubscription,
    });

    console.log('[NotificationAPI] Push subscription created and registered');
    return null; // Return actual subscription in production
  } catch (error) {
    console.error('[NotificationAPI] Failed to create push subscription:', error);
    return null;
  }
}

/**
 * Helper to convert VAPID key
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Add a mock notification (for testing)
 */
export function addMockNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'read'>): void {
  const notifications = JSON.parse(localStorage.getItem('user_notifications') || '[]');
  const newNotification: Notification = {
    ...notification,
    id: `notif_${Date.now()}`,
    createdAt: new Date().toISOString(),
    read: false,
  };
  notifications.unshift(newNotification);
  localStorage.setItem('user_notifications', JSON.stringify(notifications));
}
