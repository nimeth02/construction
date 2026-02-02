import { useState, useEffect } from 'react';
import { 
  Bell, 
  BellRing, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Send,
  RefreshCw,
  Smartphone,
  Monitor,
  Settings,
  TestTube,
  Download,
  Apple,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import {
  getNotificationPermission,
  requestNotificationPermission,
  showBrowserNotification,
  triggerTestNotification,
} from '@/services/notificationService';
import { sendTestNotificationViaSW, getServiceWorkerStatus } from '@/services/pushTestService';
import { usePWA } from '@/hooks/usePWA';
import type { NotificationType } from '@/types';

interface PermissionStatusProps {
  status: NotificationPermission | 'unsupported';
}

function PermissionStatusBadge({ status }: PermissionStatusProps) {
  const config = {
    granted: {
      label: 'Allowed',
      icon: CheckCircle2,
      variant: 'default' as const,
      className: 'bg-success text-success-foreground',
    },
    denied: {
      label: 'Blocked',
      icon: XCircle,
      variant: 'destructive' as const,
      className: '',
    },
    default: {
      label: 'Not Yet Enabled',
      icon: AlertCircle,
      variant: 'secondary' as const,
      className: '',
    },
    unsupported: {
      label: 'Not Supported',
      icon: AlertCircle,
      variant: 'outline' as const,
      className: '',
    },
  };

  const { label, icon: Icon, variant, className } = config[status];

  return (
    <Badge variant={variant} className={`gap-1 ${className}`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}

export function NotificationTestPanel() {
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission | 'unsupported'>(
    getNotificationPermission()
  );
  const [swStatus, setSwStatus] = useState<'checking' | 'active' | 'inactive'>('checking');
  const [isRequesting, setIsRequesting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  
  const { isInstalled, isIOS, installApp, isInstallable } = usePWA();

  useEffect(() => {
    // Check service worker status
    checkServiceWorkerStatus();
    
    // Listen for permission changes
    const interval = setInterval(() => {
      const currentStatus = getNotificationPermission();
      if (currentStatus !== permissionStatus) {
        setPermissionStatus(currentStatus);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [permissionStatus]);

  const checkServiceWorkerStatus = async () => {
    const status = await getServiceWorkerStatus();
    setSwStatus(status.active ? 'active' : 'inactive');
  };

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    const result = await requestNotificationPermission();
    setPermissionStatus(result);
    
    if (result === 'granted') {
      toast.success('Notifications enabled successfully!');
    } else if (result === 'denied') {
      toast.error('Notifications were blocked. Please enable in browser settings.');
    }
    setIsRequesting(false);
  };

  const handleSendTestNotification = async (method: 'browser' | 'sw') => {
    if (permissionStatus !== 'granted') {
      toast.error('Please enable notifications first');
      return;
    }

    setIsSending(true);
    
    try {
      if (method === 'sw') {
        // Use Service Worker to show notification (works in background)
        const success = await sendTestNotificationViaSW({
          title: 'Test Notification',
          body: 'Push notifications are working correctly 🎉',
          url: '/dashboard',
        });
        
        if (success) {
          toast.success('Test notification sent via Service Worker');
        } else {
          toast.error('Failed to send via Service Worker, trying fallback...');
          triggerTestNotification('system');
        }
      } else {
        // Use Browser Notification API directly
        const success = await showBrowserNotification({
          title: 'Test Notification',
          body: 'Browser notifications are working correctly 🎉',
          type: 'system',
          data: { url: '/dashboard' },
        });
        
        if (success) {
          toast.success('Test notification sent via Browser API');
        } else {
          toast.error('Failed to show notification');
        }
      }
    } catch (error) {
      console.error('Error sending test notification:', error);
      toast.error('Failed to send test notification');
    }
    
    setIsSending(false);
  };

  const handleSendTypedNotification = (type: NotificationType) => {
    if (permissionStatus !== 'granted') {
      toast.error('Please enable notifications first');
      return;
    }
    triggerTestNotification(type);
    toast.success(`Test ${type.replace('_', ' ')} notification sent`);
  };

  const openBrowserSettings = () => {
    const isChrome = navigator.userAgent.includes('Chrome');
    const isFirefox = navigator.userAgent.includes('Firefox');
    const isSafari = navigator.userAgent.includes('Safari') && !isChrome;
    
    let instructions = '';
    if (isIOS) {
      instructions = 'iOS: Settings → Notifications → Safari → Allow Notifications. Note: Must be installed as PWA first!';
    } else if (isChrome) {
      instructions = 'Click the lock/tune icon in the address bar → Site settings → Notifications → Allow';
    } else if (isFirefox) {
      instructions = 'Click the lock icon in the address bar → Clear permissions → Reload and try again';
    } else if (isSafari) {
      instructions = 'Safari → Settings → Websites → Notifications → Allow for this site';
    } else {
      instructions = 'Check your browser settings to enable notifications for this site';
    }
    
    toast.info(instructions, { duration: 10000 });
  };

  const handleInstallPWA = async () => {
    if (isInstallable) {
      const success = await installApp();
      if (success) {
        toast.success('App installed! You can now receive push notifications.');
      }
    } else if (isIOS) {
      toast.info('Tap the Share button → "Add to Home Screen" to install', { duration: 8000 });
    }
  };

  // Check if iOS and not installed as PWA
  const showIOSWarning = isIOS && !isInstalled;
  const showInstallPrompt = !isInstalled && (isInstallable || isIOS);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TestTube className="h-5 w-5 text-primary" />
            <CardTitle>Push Notification Testing</CardTitle>
          </div>
          <PermissionStatusBadge status={permissionStatus} />
        </div>
        <CardDescription>
          Test push notifications on desktop and mobile devices for development and QA.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* iOS PWA Warning */}
        {showIOSWarning && (
          <Alert className="border-warning/50 bg-warning/10">
            <Apple className="h-4 w-4" />
            <AlertTitle className="text-warning-foreground">iPhone/iPad Detected</AlertTitle>
            <AlertDescription className="space-y-2">
              <p>
                Push notifications <strong>only work on iOS</strong> when the app is installed as a PWA (Home Screen App).
              </p>
              <div className="text-sm space-y-1">
                <p className="font-medium">To install:</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>Tap the <strong>Share</strong> button (square with arrow)</li>
                  <li>Scroll down and tap <strong>"Add to Home Screen"</strong></li>
                  <li>Open the app from your home screen</li>
                  <li>Then enable notifications with the button below</li>
                </ol>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Install PWA Prompt for non-iOS */}
        {showInstallPrompt && !isIOS && (
          <Alert>
            <Download className="h-4 w-4" />
            <AlertTitle>Install for Best Experience</AlertTitle>
            <AlertDescription className="space-y-2">
              <p>Install LevoHub as an app for reliable push notifications, even when the browser is closed.</p>
              <Button size="sm" onClick={handleInstallPWA} className="gap-2 mt-2">
                <Download className="h-4 w-4" />
                Install App
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Status Section */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">System Status</h4>
          <div className="grid gap-2 text-sm">
            <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-muted-foreground" />
                <span>Notification Permission</span>
              </div>
              <PermissionStatusBadge status={permissionStatus} />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span>Service Worker</span>
              </div>
              <Badge variant={swStatus === 'active' ? 'default' : 'secondary'} className={swStatus === 'active' ? 'bg-success text-success-foreground' : ''}>
                {swStatus === 'checking' ? 'Checking...' : swStatus === 'active' ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                {isIOS ? <Apple className="h-4 w-4 text-muted-foreground" /> : <Monitor className="h-4 w-4 text-muted-foreground" />}
                <span>Platform</span>
              </div>
              <Badge variant="outline">
                {isIOS ? (
                  <><Apple className="h-3 w-3 mr-1" /> iOS</>
                ) : /Mobi|Android/i.test(navigator.userAgent) ? (
                  <><Smartphone className="h-3 w-3 mr-1" /> Android</>
                ) : (
                  <><Monitor className="h-3 w-3 mr-1" /> Desktop</>
                )}
              </Badge>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <Download className="h-4 w-4 text-muted-foreground" />
                <span>PWA Installed</span>
              </div>
              <Badge variant={isInstalled ? 'default' : 'secondary'} className={isInstalled ? 'bg-success text-success-foreground' : ''}>
                {isInstalled ? (
                  <><CheckCircle2 className="h-3 w-3 mr-1" /> Yes</>
                ) : (
                  <><XCircle className="h-3 w-3 mr-1" /> No</>
                )}
              </Badge>
            </div>
          </div>
        </div>

        <Separator />

        {/* Permission Section */}
        {permissionStatus !== 'granted' && (
          <>
            <div className="space-y-3">
              <h4 className="text-sm font-medium">Enable Notifications</h4>
              
              {permissionStatus === 'denied' && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 space-y-2">
                  <p className="text-sm text-destructive font-medium">
                    Notifications are blocked in your browser
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Please enable them in browser settings to receive alerts.
                  </p>
                </div>
              )}

              {isIOS && !isInstalled && permissionStatus === 'default' && (
                <div className="rounded-lg border border-warning/50 bg-warning/10 p-3 space-y-2">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    Install required on iOS
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The permission button will only work after installing the app to your Home Screen.
                  </p>
                </div>
              )}
              
              <div className="flex flex-wrap gap-2">
                <Button 
                  onClick={handleRequestPermission}
                  disabled={isRequesting || permissionStatus === 'unsupported'}
                  className="gap-2"
                >
                  <Bell className="h-4 w-4" />
                  {isRequesting ? 'Requesting...' : permissionStatus === 'denied' ? 'Try Enabling Again' : '👉 Allow Notifications'}
                </Button>
                
                {permissionStatus === 'denied' && (
                  <Button variant="outline" onClick={openBrowserSettings} className="gap-2">
                    <Settings className="h-4 w-4" />
                    How to Enable Manually
                  </Button>
                )}
              </div>
            </div>
            <Separator />
          </>
        )}

        {/* Test Notifications Section */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Send Test Notification</h4>
          <p className="text-sm text-muted-foreground">
            Test notification delivery on your current device. 
            {isIOS && ' On iOS, make sure the app is installed as a PWA first.'}
          </p>
          
          <div className="flex flex-wrap gap-2">
            <Button 
              onClick={() => handleSendTestNotification('sw')}
              disabled={isSending || permissionStatus !== 'granted'}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              {isSending ? 'Sending...' : 'Send Test Notification'}
            </Button>
            
            <Button 
              variant="outline"
              onClick={() => handleSendTestNotification('browser')}
              disabled={isSending || permissionStatus !== 'granted'}
              className="gap-2"
            >
              <BellRing className="h-4 w-4" />
              Browser API Test
            </Button>
            
            <Button 
              variant="ghost"
              onClick={checkServiceWorkerStatus}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Status
            </Button>
          </div>
        </div>

        <Separator />

        {/* Notification Type Tests */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Test by Notification Type</h4>
          <p className="text-sm text-muted-foreground">
            Test specific notification types to verify styling and behavior.
          </p>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleSendTypedNotification('task_assigned')}
              disabled={permissionStatus !== 'granted'}
              className="justify-start gap-2"
            >
              📋 Task Assigned
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleSendTypedNotification('task_completed')}
              disabled={permissionStatus !== 'granted'}
              className="justify-start gap-2"
            >
              ✅ Task Completed
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleSendTypedNotification('deadline_reminder')}
              disabled={permissionStatus !== 'granted'}
              className="justify-start gap-2"
            >
              ⏰ Deadline
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleSendTypedNotification('rework_request')}
              disabled={permissionStatus !== 'granted'}
              className="justify-start gap-2"
            >
              🔄 Rework
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => handleSendTypedNotification('system')}
              disabled={permissionStatus !== 'granted'}
              className="justify-start gap-2"
            >
              🔔 System
            </Button>
          </div>
        </div>

        {/* Debug Info */}
        <Separator />
        
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Debug Info</h4>
          <div className="text-xs font-mono bg-muted/50 p-3 rounded-lg space-y-1">
            <p>Platform: {isIOS ? 'iOS' : /Android/i.test(navigator.userAgent) ? 'Android' : 'Desktop'}</p>
            <p>PWA Installed: {isInstalled ? 'Yes' : 'No'}</p>
            <p>Service Worker: {'serviceWorker' in navigator ? 'Supported' : 'Not Supported'}</p>
            <p>Push Manager: {'PushManager' in window ? 'Supported' : 'Not Supported'}</p>
            <p>Notification API: {'Notification' in window ? 'Supported' : 'Not Supported'}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            💡 Open browser DevTools → Console to see detailed Service Worker logs.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
