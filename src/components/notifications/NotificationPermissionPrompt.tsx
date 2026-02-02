import { useState, useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  hasAskedPermission,
  getNotificationPermission,
  requestNotificationPermission,
  setPermissionAsked,
} from '@/services/notificationService';
import { cn } from '@/lib/utils';

export function NotificationPermissionPrompt() {
  const [isVisible, setIsVisible] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    // Only show if we haven't asked before and permission is default
    const permission = getNotificationPermission();
    const asked = hasAskedPermission();
    
    if (!asked && permission === 'default') {
      // Delay showing the prompt for a better UX
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAllow = async () => {
    setIsRequesting(true);
    await requestNotificationPermission();
    setIsRequesting(false);
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setPermissionAsked();
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 sm:left-auto sm:right-4 sm:w-96 animate-in slide-in-from-bottom-4 duration-300">
      <Card className="border-primary/20 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Bell className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-foreground">Enable Notifications</h4>
                  <p className="text-sm text-muted-foreground">
                    Get instant alerts for task assignments, deadlines, and updates.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0"
                  onClick={handleDismiss}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleAllow}
                  disabled={isRequesting}
                  className="gap-2"
                >
                  <Bell className="h-4 w-4" />
                  {isRequesting ? 'Requesting...' : 'Allow Notifications'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                >
                  Maybe Later
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
