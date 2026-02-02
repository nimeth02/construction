import { useState, useEffect } from 'react';
import { Bell, BellOff, CheckCircle2, AlertCircle, Clock, RefreshCw, Settings2 } from 'lucide-react';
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
import { toast } from 'sonner';

export function NotificationSettingsCard() {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [prefs, setPrefs] = useState(getNotificationPreferences());

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  const handleRequestPermission = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    
    if (result === 'granted') {
      toast.success('Notifications enabled successfully!');
    } else if (result === 'denied') {
      toast.error('Notifications were blocked. Please enable them in your browser settings.');
    }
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
        {/* Permission Status */}
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/50 p-4">
          <div className="flex items-center gap-3">
            {permission === 'granted' ? (
              <Bell className="h-5 w-5 text-success" />
            ) : (
              <BellOff className="h-5 w-5 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium">Browser Notifications</p>
              <p className="text-sm text-muted-foreground">
                {permission === 'granted' 
                  ? 'You will receive push notifications'
                  : permission === 'denied'
                  ? 'Notifications are blocked in your browser'
                  : permission === 'unsupported'
                  ? 'Your browser does not support notifications'
                  : 'Enable to receive instant alerts'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getPermissionBadge()}
            {permission !== 'granted' && permission !== 'unsupported' && (
              <Button size="sm" onClick={handleRequestPermission}>
                Enable
              </Button>
            )}
          </div>
        </div>

        {permission === 'denied' && (
          <div className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm">
            <p className="font-medium text-warning">Notifications Blocked</p>
            <p className="text-muted-foreground mt-1">
              To enable notifications, click the lock icon in your browser's address bar and allow notifications for this site.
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
