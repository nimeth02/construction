/**
 * Push Notification Test Service
 * 
 * Provides utilities for testing push notifications during development.
 * Includes Service Worker communication, status checking, and test triggers.
 */

interface TestNotificationOptions {
  title?: string;
  body?: string;
  url?: string;
  tag?: string;
}

interface ServiceWorkerStatus {
  supported: boolean;
  registered: boolean;
  active: boolean;
  controller: boolean;
  pushManagerSupported: boolean;
}

/**
 * Get the current status of the Service Worker
 */
export async function getServiceWorkerStatus(): Promise<ServiceWorkerStatus> {
  const status: ServiceWorkerStatus = {
    supported: 'serviceWorker' in navigator,
    registered: false,
    active: false,
    controller: false,
    pushManagerSupported: 'PushManager' in window,
  };

  if (!status.supported) {
    return status;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    status.registered = !!registration;
    status.active = !!registration?.active;
    status.controller = !!navigator.serviceWorker.controller;
    
    console.log('[PushTestService] Service Worker Status:', status);
  } catch (error) {
    console.error('[PushTestService] Error checking SW status:', error);
  }

  return status;
}

/**
 * Send a test notification via the Service Worker
 * This simulates a push notification without needing a backend
 */
export async function sendTestNotificationViaSW(options: TestNotificationOptions = {}): Promise<boolean> {
  console.log('[PushTestService] Sending test notification via SW...');
  
  if (!('serviceWorker' in navigator)) {
    console.error('[PushTestService] Service Worker not supported');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    if (!registration.active) {
      console.error('[PushTestService] No active Service Worker');
      return false;
    }

    // Send message to Service Worker to show notification
    registration.active.postMessage({
      type: 'SHOW_TEST_NOTIFICATION',
      title: options.title || 'Test Notification',
      body: options.body || 'Push notifications are working correctly 🎉',
      url: options.url || '/dashboard',
      tag: options.tag || `test-${Date.now()}`,
    });

    console.log('[PushTestService] Test notification message sent to SW');
    return true;
  } catch (error) {
    console.error('[PushTestService] Error sending test notification:', error);
    return false;
  }
}

/**
 * Register the custom service worker for push notifications
 * Call this in addition to the PWA service worker
 */
export async function registerPushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    console.warn('[PushTestService] Service Worker not supported');
    return null;
  }

  try {
    // The VitePWA plugin handles the main SW registration
    // We'll rely on the existing SW and add push handling via messages
    const registration = await navigator.serviceWorker.ready;
    console.log('[PushTestService] Service Worker ready:', registration.scope);
    return registration;
  } catch (error) {
    console.error('[PushTestService] Failed to get SW registration:', error);
    return null;
  }
}

/**
 * Setup listener for notification click events from Service Worker
 */
export function setupNotificationClickHandler(onNavigate: (url: string) => void): () => void {
  if (!('serviceWorker' in navigator)) {
    return () => {};
  }

  const handler = (event: MessageEvent) => {
    console.log('[PushTestService] Message from SW:', event.data);
    
    if (event.data?.type === 'NOTIFICATION_CLICK') {
      const url = event.data.url || '/dashboard';
      console.log('[PushTestService] Navigating to:', url);
      onNavigate(url);
    }
  };

  navigator.serviceWorker.addEventListener('message', handler);
  
  return () => {
    navigator.serviceWorker.removeEventListener('message', handler);
  };
}

/**
 * Check if push notifications are fully supported
 */
export function checkPushSupport(): {
  supported: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  
  if (!('serviceWorker' in navigator)) {
    reasons.push('Service Workers not supported');
  }
  
  if (!('PushManager' in window)) {
    reasons.push('Push API not supported');
  }
  
  if (!('Notification' in window)) {
    reasons.push('Notification API not supported');
  }
  
  // iOS Safari detection
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone;
  
  if (isIOS && !isStandalone) {
    reasons.push('iOS requires app to be installed (Add to Home Screen) for push notifications');
  }

  return {
    supported: reasons.length === 0,
    reasons,
  };
}

/**
 * Simulate receiving a push event (for testing without backend)
 * This directly shows a notification using the Notification API
 */
export async function simulatePushEvent(payload: {
  title: string;
  body: string;
  type?: string;
  url?: string;
}): Promise<boolean> {
  console.log('[PushTestService] Simulating push event:', payload);
  
  if (Notification.permission !== 'granted') {
    console.error('[PushTestService] Notification permission not granted');
    return false;
  }

  try {
    // Try Service Worker notification first (works in background)
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(payload.title, {
        body: payload.body,
        icon: '/pwa-icon-192.png',
        badge: '/pwa-icon-192.png',
        tag: `simulated-${Date.now()}`,
        data: {
          url: payload.url || '/notifications',
          type: payload.type || 'system',
        },
      });
      console.log('[PushTestService] Simulated notification shown via SW');
      return true;
    }

    // Fallback to regular Notification API
    new Notification(payload.title, {
      body: payload.body,
      icon: '/pwa-icon-192.png',
      tag: `simulated-${Date.now()}`,
    });
    console.log('[PushTestService] Simulated notification shown via Notification API');
    return true;
  } catch (error) {
    console.error('[PushTestService] Failed to simulate push event:', error);
    return false;
  }
}

// Backend endpoint placeholders (ready for integration)
export const NOTIFICATION_ENDPOINTS = {
  SUBSCRIBE: '/api/notifications/subscribe',
  UNSUBSCRIBE: '/api/notifications/unsubscribe',
  TEST: '/api/notifications/test',
  SEND: '/api/notifications/send',
  LIST: '/api/notifications',
  MARK_READ: '/api/notifications/:id/read',
  UNREAD_COUNT: '/api/notifications/unread-count',
} as const;

/**
 * Mock backend test endpoint (placeholder)
 * Replace with actual API call when backend is ready
 */
export async function triggerBackendTestNotification(userId: string): Promise<boolean> {
  console.log('[PushTestService] Backend test notification placeholder called');
  console.log(`[PushTestService] Would POST to ${NOTIFICATION_ENDPOINTS.TEST} for user ${userId}`);
  
  // Placeholder - simulate the call
  // In production:
  // const response = await fetch(NOTIFICATION_ENDPOINTS.TEST, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ userId }),
  // });
  // return response.ok;
  
  // For now, just simulate locally
  return simulatePushEvent({
    title: 'Backend Test Notification',
    body: 'This simulates a notification triggered by the backend.',
    type: 'system',
    url: '/dashboard',
  });
}
