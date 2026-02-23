import { useState } from 'react';
import { Save, Upload, Palette, Bell, Clock, Shield } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTheme } from '@/components/theme/ThemeProvider';
import { toast } from 'sonner';
import { NotificationSettingsCard, NotificationTestPanel } from '@/components/notifications';

const Settings = () => {
  const { theme, setTheme } = useTheme();
  const [tenantSettings, setTenantSettings] = useState({
    name: 'ConstructFlow Demo',
    timezone: 'America/New_York',
    primaryColor: '#6366f1',
    logoUrl: '',
  });

  const [notifications, setNotifications] = useState({
    emailEnabled: true,
    pushEnabled: true,
    reminderHours: [24, 2],
    dailyDigest: false,
  });

  const [passwordFields, setPasswordFields] = useState({
    current: '',
    newPassword: '',
    confirm: '',
  });

  const handleSaveGeneral = () => {
    toast.success('Settings saved successfully');
  };

  const handleSaveNotifications = () => {
    toast.success('Notification preferences updated');
  };

  const handleUploadLogo = () => {
    toast.info('Logo upload coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleUpdatePassword = () => {
    if (!passwordFields.current || !passwordFields.newPassword || !passwordFields.confirm) {
      toast.error('Please fill in all password fields');
      return;
    }
    if (passwordFields.newPassword !== passwordFields.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordFields.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    toast.success('Password updated successfully');
    setPasswordFields({ current: '', newPassword: '', confirm: '' });
  };

  const handleEnable2FA = () => {
    toast.info('Two-factor authentication setup coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleViewSessions = () => {
    toast.info('Active sessions view coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleAddReminder = () => {
    toast.info('Custom reminder added', {
      description: 'Feature ready for backend integration',
    });
  };

  return (
    <AppLayout title="Settings" subtitle="Configure your workspace">
      <Tabs defaultValue="appearance" className="space-y-6">
        <TabsList>
          {/* <TabsTrigger value="general">General</TabsTrigger> */}
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Tenant Information
              </CardTitle>
              <CardDescription>
                Configure your organization's basic settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="tenantName">Organization Name</Label>
                <Input
                  id="tenantName"
                  value={tenantSettings.name}
                  onChange={(e) => setTenantSettings({ ...tenantSettings, name: e.target.value })}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select
                  value={tenantSettings.timezone}
                  onValueChange={(value) => setTenantSettings({ ...tenantSettings, timezone: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                    <SelectItem value="UTC">UTC</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="logo">Logo</Label>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <Button variant="outline" onClick={handleUploadLogo}>Upload Logo</Button>
                </div>
              </div>

              <Separator />
              
              <Button onClick={handleSaveGeneral} className="gap-2">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent> */}

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Theme
              </CardTitle>
              <CardDescription>
                Customize the appearance of your workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <Label>Color Mode</Label>
                <div className="grid grid-cols-3 gap-4">
                  <Button
                    variant={theme === 'light' ? 'default' : 'outline'}
                    className="justify-start"
                    onClick={() => setTheme('light')}
                  >
                    ☀️ Light
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'default' : 'outline'}
                    className="justify-start"
                    onClick={() => setTheme('dark')}
                  >
                    🌙 Dark
                  </Button>
                  <Button
                    variant={theme === 'system' ? 'default' : 'outline'}
                    className="justify-start"
                    onClick={() => setTheme('system')}
                  >
                    💻 System
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="grid gap-2">
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={tenantSettings.primaryColor}
                    onChange={(e) => setTenantSettings({ ...tenantSettings, primaryColor: e.target.value })}
                    className="w-16 h-10 p-1"
                  />
                  <Input
                    value={tenantSettings.primaryColor}
                    onChange={(e) => setTenantSettings({ ...tenantSettings, primaryColor: e.target.value })}
                    className="w-32"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          {/* Push Notifications Card */}
          <NotificationSettingsCard />

          {/* Notification Testing Panel */}
          <NotificationTestPanel />

          {/* Email Preferences Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Email Preferences
              </CardTitle>
              <CardDescription>
                Configure email notification settings.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive notifications via email
                  </p>
                </div>
                <Switch
                  checked={notifications.emailEnabled}
                  onCheckedChange={(checked) => {
                    setNotifications({ ...notifications, emailEnabled: checked });
                    toast.success(checked ? 'Email notifications enabled' : 'Email notifications disabled');
                  }}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Daily Digest</Label>
                  <p className="text-sm text-muted-foreground">
                    Get a daily summary of activities
                  </p>
                </div>
                <Switch
                  checked={notifications.dailyDigest}
                  onCheckedChange={(checked) => {
                    setNotifications({ ...notifications, dailyDigest: checked });
                    toast.success(checked ? 'Daily digest enabled' : 'Daily digest disabled');
                  }}
                />
              </div>

              <Separator />

              <div className="grid gap-2">
                <Label className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Deadline Reminders
                </Label>
                <p className="text-sm text-muted-foreground">
                  When to send deadline reminders before due date
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm">24 hours before</Button>
                  <Button variant="secondary" size="sm">2 hours before</Button>
                  <Button variant="outline" size="sm" onClick={handleAddReminder}>+ Add reminder</Button>
                </div>
              </div>

              <Separator />

              <Button onClick={handleSaveNotifications} className="gap-2">
                <Save className="h-4 w-4" />
                Save Email Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Settings
              </CardTitle>
              <CardDescription>
                Manage your account security preferences.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label>Current Password</Label>
                  <Input 
                    type="password" 
                    placeholder="Enter current password"
                    value={passwordFields.current}
                    onChange={(e) => setPasswordFields({ ...passwordFields, current: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>New Password</Label>
                  <Input 
                    type="password" 
                    placeholder="Enter new password"
                    value={passwordFields.newPassword}
                    onChange={(e) => setPasswordFields({ ...passwordFields, newPassword: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Confirm New Password</Label>
                  <Input 
                    type="password" 
                    placeholder="Confirm new password"
                    value={passwordFields.confirm}
                    onChange={(e) => setPasswordFields({ ...passwordFields, confirm: e.target.value })}
                  />
                </div>
                <Button variant="outline" onClick={handleUpdatePassword}>Update Password</Button>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Two-Factor Authentication</Label>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security
                  </p>
                </div>
                <Button variant="outline" onClick={handleEnable2FA}>Enable 2FA</Button>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label>Active Sessions</Label>
                  <p className="text-sm text-muted-foreground">
                    Manage devices logged into your account
                  </p>
                </div>
                <Button variant="outline" onClick={handleViewSessions}>View Sessions</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
};

export default Settings;
