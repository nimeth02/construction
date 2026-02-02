import { useState } from 'react';
import { Bell, ExternalLink, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  requestNotificationPermission,
  getNotificationPermission,
} from '@/services/notificationService';
import { createAndRegisterPushSubscription } from '@/services/notificationApi';
import { toast } from 'sonner';

interface NotificationPermissionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string;
}

export function NotificationPermissionModal({
  open,
  onOpenChange,
  userId = 'demo-user',
}: NotificationPermissionModalProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [permissionState, setPermissionState] = useState<NotificationPermission | 'unsupported'>(
    getNotificationPermission()
  );

  const handleAllowNotifications = async () => {
    setIsRequesting(true);
    
    const result = await requestNotificationPermission();
    setPermissionState(result);
    
    if (result === 'granted') {
      // Register push subscription with backend
      await createAndRegisterPushSubscription(userId);
      toast.success('Notifications enabled successfully!');
      onOpenChange(false);
    } else if (result === 'denied') {
      toast.error('Notifications were blocked. See instructions below to enable manually.');
    }
    
    setIsRequesting(false);
  };

  const openBrowserSettings = () => {
    // Open browser-specific instructions
    const isChrome = navigator.userAgent.includes('Chrome');
    const isFirefox = navigator.userAgent.includes('Firefox');
    const isSafari = navigator.userAgent.includes('Safari') && !isChrome;
    
    let instructions = '';
    if (isChrome) {
      instructions = 'Click the lock icon in the address bar → Site settings → Notifications → Allow';
    } else if (isFirefox) {
      instructions = 'Click the lock icon in the address bar → Clear permissions → Reload and try again';
    } else if (isSafari) {
      instructions = 'Safari → Preferences → Websites → Notifications → Allow for this site';
    } else {
      instructions = 'Check your browser settings to enable notifications for this site';
    }
    
    toast.info(instructions, { duration: 10000 });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center sm:text-left">
          <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mb-4">
            <Bell className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-xl">🔔 Stay Updated with Notifications</DialogTitle>
          <DialogDescription className="text-base">
            Enable notifications to receive task assignments, deadline reminders, and important project updates in real time.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Benefits list */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Instant task assignment alerts</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Deadline reminders before due dates</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Real-time project updates</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Works even when app is in background</span>
            </div>
          </div>

          {/* Permission denied warning */}
          {permissionState === 'denied' && (
            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-destructive" />
                <p className="font-medium text-destructive text-sm">
                  Notifications are currently blocked
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                Your browser has blocked notifications for this site. You'll need to enable them manually in your browser settings.
              </p>
            </div>
          )}

          {/* Unsupported browser warning */}
          {permissionState === 'unsupported' && (
            <div className="rounded-lg border border-warning/50 bg-warning/10 p-3">
              <p className="text-sm text-muted-foreground">
                Your browser doesn't support push notifications. Try using Chrome, Firefox, or Edge for the best experience.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {/* Primary Allow Button */}
          <Button
            onClick={handleAllowNotifications}
            disabled={isRequesting || permissionState === 'unsupported'}
            className="w-full gap-2"
            size="lg"
          >
            <Bell className="h-4 w-4" />
            {isRequesting ? 'Requesting Permission...' : '👉 Allow Notifications'}
          </Button>

          {/* Manual enable button for denied state */}
          {permissionState === 'denied' && (
            <Button
              variant="outline"
              onClick={openBrowserSettings}
              className="w-full gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              How to Enable Manually
            </Button>
          )}

          {/* Maybe later button */}
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Maybe Later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
