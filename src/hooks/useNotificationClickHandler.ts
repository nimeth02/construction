import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setupNotificationClickHandler } from '@/services/pushTestService';

/**
 * Hook to handle notification clicks from Service Worker
 * Navigates to the appropriate route when a notification is clicked
 */
export function useNotificationClickHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    // Setup the listener for notification clicks from Service Worker
    const cleanup = setupNotificationClickHandler((url) => {
      console.log('[useNotificationClickHandler] Navigating to:', url);
      navigate(url);
    });

    return cleanup;
  }, [navigate]);
}
