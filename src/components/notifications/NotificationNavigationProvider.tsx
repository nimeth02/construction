import { ReactNode } from 'react';
import { useNotificationClickHandler } from '@/hooks/useNotificationClickHandler';

interface NotificationNavigationProviderProps {
  children: ReactNode;
}

/**
 * Wrapper component that sets up notification click handling for navigation
 * Must be used inside a Router context
 */
export function NotificationNavigationProvider({ children }: NotificationNavigationProviderProps) {
  // Setup the notification click handler for navigation
  useNotificationClickHandler();
  
  return <>{children}</>;
}
