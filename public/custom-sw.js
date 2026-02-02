/**
 * Custom Service Worker for Push Notifications
 * This file handles push events and notification clicks with detailed logging
 */

// Logging helper
const log = (message, data = null) => {
  const timestamp = new Date().toISOString();
  console.log(`[LevoHub SW ${timestamp}] ${message}`, data || '');
};

// Push event - triggered when server sends a push notification
self.addEventListener('push', (event) => {
  log('📥 Push event received');
  
  let notificationData = {
    title: 'LevoHub Notification',
    body: 'You have a new notification',
    icon: '/pwa-icon-192.png',
    badge: '/pwa-icon-192.png',
    tag: `levohub-${Date.now()}`,
    data: {
      url: '/notifications',
      type: 'system',
    },
  };

  // Try to parse push data if available
  if (event.data) {
    try {
      const payload = event.data.json();
      log('📦 Push payload:', payload);
      notificationData = {
        ...notificationData,
        ...payload,
        data: {
          ...notificationData.data,
          ...payload.data,
        },
      };
    } catch (e) {
      log('⚠️ Could not parse push data, using text:', event.data.text());
      notificationData.body = event.data.text();
    }
  }

  log('🔔 Showing notification:', notificationData);

  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      data: notificationData.data,
      requireInteraction: notificationData.requireInteraction || false,
      vibrate: [200, 100, 200],
    })
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  log('👆 Notification clicked:', event.notification.tag);
  
  event.notification.close();
  
  const urlToOpen = event.notification.data?.url || '/dashboard';
  log('🔗 Opening URL:', urlToOpen);

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      log(`📱 Found ${clientList.length} open client(s)`);
      
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(self.registration.scope) && 'focus' in client) {
          log('✅ Focusing existing window and navigating');
          client.postMessage({
            type: 'NOTIFICATION_CLICK',
            url: urlToOpen,
          });
          return client.focus();
        }
      }
      
      // If app is not open, open a new window
      if (clients.openWindow) {
        log('🆕 Opening new window');
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Notification close handler
self.addEventListener('notificationclose', (event) => {
  log('❌ Notification closed:', event.notification.tag);
});

// Message handler for test notifications
self.addEventListener('message', (event) => {
  log('📨 Message received:', event.data);
  
  if (event.data && event.data.type === 'SHOW_TEST_NOTIFICATION') {
    log('🧪 Test notification requested');
    
    self.registration.showNotification(event.data.title || 'Test Notification', {
      body: event.data.body || 'Push notifications are working correctly 🎉',
      icon: '/pwa-icon-192.png',
      badge: '/pwa-icon-192.png',
      tag: `test-${Date.now()}`,
      data: {
        url: event.data.url || '/dashboard',
        type: 'test',
      },
      vibrate: [200, 100, 200],
    }).then(() => {
      log('✅ Test notification shown successfully');
    }).catch((err) => {
      log('❌ Failed to show test notification:', err);
    });
  }
});

// Service worker activation
self.addEventListener('activate', (event) => {
  log('✨ Service Worker activated');
  event.waitUntil(clients.claim());
});

// Service worker installation
self.addEventListener('install', (event) => {
  log('📦 Service Worker installed');
  self.skipWaiting();
});

log('🚀 Custom Service Worker loaded');
