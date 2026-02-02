import { useState, useEffect } from 'react';
import { Bell, BellOff, CheckCircle2, AlertCircle, Clock, RefreshCw, Settings2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  getNotificationPreferences,
  saveNotificationPreferences,
  getNotificationPermission,
  requestNotificationPermission,
  triggerTestNotification,
} from '@/services/notificationService';
import { createAndRegisterPushSubscription } from '@/services/notificationApi';
import { toast } from 'sonner';

export function NotificationSettingsCard() {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [prefs, setPrefs] = useState(getNotificationPreferences());
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    const result = await requestNotificationPermission();
    setPermission(result);
    
    if (result === 'granted') {
      // Register push subscription with backend
      await createAndRegisterPushSubscription('demo-user');
      toast.success('Notifications enabled successfully!');
    } else if (result === 'denied') {
      toast.error('Notifications were blocked. See instructions below to enable manually.');
    }
    setIsRequesting(false);
  };

  const updatePreference = (key: keyof typeof prefs, value: boolean) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    saveNotificationPreferences(updated);
  };

  const handleTestNotification = () => {
    if (permission !== 'granted') {
      toast.error('Please enable notifications first');
      return;
    }
    triggerTestNotification('task_assigned');
    toast.success('Test notification sent!');
  };

  const openBrowserSettings = () => {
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

  const getPermissionBadge = () => {
    switch (permission) {
      case 'granted':
        return <Badge variant="default" className="bg-success text-success-foreground">Enabled</Badge>;
      case 'denied':
        return <Badge variant="destructive">Blocked</Badge>;
      case 'unsupported':
        return <Badge variant="secondary">Not Supported</Badge>;
      default:
        return <Badge variant="outline">Not Set</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Push Notifications
        </CardTitle>
        <CardDescription>
          Receive real-time alerts for important updates
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Permission Status - Enhanced UI */}
        {permission !== 'granted' && (
          <div className="rounded-lg border-2 border-primary/20 bg-primary/5 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-foreground">🔔 Stay Updated with Notifications</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Enable notifications to receive task assignments, deadline reminders, and important project updates in real time.
                </p>
              </div>
            </div>
            
            {/* Benefits */}
            <div className="grid gap-2 pl-13">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                <span>Instant task assignment alerts</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                <span>Deadline reminders before due dates</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                <span>Works even when app is in background</span>
              </div>
            </div>

            {/* Primary Allow Button */}
            <Button 
              onClick={handleRequestPermission} 
              disabled={isRequesting || permission === 'unsupported'}
              className="w-full gap-2"
              size="lg"
            >
              <Bell className="h-4 w-4" />
              {isRequesting ? 'Requesting Permission...' : '👉 Allow Notifications'}
            </Button>
          </div>
        )}

        {/* Granted state */}
        {permission === 'granted' && (
          <div className="flex items-center justify-between rounded-lg border border-success/30 bg-success/10 p-4">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-success" />
              <div>
                <p className="font-medium">Browser Notifications</p>
                <p className="text-sm text-muted-foreground">
                  You will receive push notifications
                </p>
              </div>
            </div>
            {getPermissionBadge()}
          </div>
        )}

        {/* Denied state with instructions */}
        {permission === 'denied' && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <p className="font-medium text-destructive">Notifications Blocked</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Your browser has blocked notifications for this site. You can still try the button above, or enable them manually in your browser settings.
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={openBrowserSettings}
              className="gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              How to Enable Manually
            </Button>
          </div>
        )}

        {/* Unsupported state */}
        {permission === 'unsupported' && (
          <div className="rounded-lg border border-warning/50 bg-warning/10 p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              <p className="font-medium text-warning">Not Supported</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Your browser doesn't support push notifications. Try using Chrome, Firefox, or Edge for the best experience.
            </p>
          </div>
        )}

        <Separator />

        {/* Master Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Settings2 className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label>Push Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Master toggle for all push notifications
              </p>
            </div>
          </div>
          <Switch
            checked={prefs.pushEnabled}
            onCheckedChange={(checked) => updatePreference('pushEnabled', checked)}
            disabled={permission !== 'granted'}
          />
        </div>

        <Separator />

        {/* Notification Types */}
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Notification Types</p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="h-4 w-4 text-info" />
              <Label>Task Assigned</Label>
            </div>
            <Switch
              checked={prefs.taskAssigned}
              onCheckedChange={(checked) => updatePreference('taskAssigned', checked)}
              disabled={!prefs.pushEnabled || permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <Label>Task Completed</Label>
            </div>
            <Switch
              checked={prefs.taskCompleted}
              onCheckedChange={(checked) => updatePreference('taskCompleted', checked)}
              disabled={!prefs.pushEnabled || permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-warning" />
              <Label>Deadline Reminders</Label>
            </div>
            <Switch
              checked={prefs.deadlineReminder}
              onCheckedChange={(checked) => updatePreference('deadlineReminder', checked)}
              disabled={!prefs.pushEnabled || permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <RefreshCw className="h-4 w-4 text-destructive" />
              <Label>Rework Requests</Label>
            </div>
            <Switch
              checked={prefs.reworkRequest}
              onCheckedChange={(checked) => updatePreference('reworkRequest', checked)}
              disabled={!prefs.pushEnabled || permission !== 'granted'}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
              <Label>System Alerts</Label>
            </div>
            <Switch
              checked={prefs.systemAlerts}
              onCheckedChange={(checked) => updatePreference('systemAlerts', checked)}
              disabled={!prefs.pushEnabled || permission !== 'granted'}
            />
          </div>
        </div>

        <Separator />

        {/* Test Notification */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Test Notifications</p>
            <p className="text-sm text-muted-foreground">
              Send a test notification to verify setup
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleTestNotification}
            disabled={permission !== 'granted' || !prefs.pushEnabled}
          >
            Send Test
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
