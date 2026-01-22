import { useState } from 'react';
import { Bell, CheckCheck, Filter, Search } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { mockNotifications } from '@/data/mockData';
import type { NotificationType } from '@/types';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';

const Notifications = () => {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotifications = mockNotifications.filter(notification => {
    const matchesRead = filter === 'all' || !notification.isRead;
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRead && matchesType && matchesSearch;
  });

  const unreadCount = mockNotifications.filter(n => !n.isRead).length;

  const iconMap: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
    task_assigned: Bell,
    task_completed: CheckCircle2,
    deadline_reminder: Clock,
    rework_request: AlertCircle,
    system: MessageSquare,
  };

  const colorMap: Record<NotificationType, string> = {
    task_assigned: 'text-info bg-info/10',
    task_completed: 'text-success bg-success/10',
    deadline_reminder: 'text-warning bg-warning/10',
    rework_request: 'text-destructive bg-destructive/10',
    system: 'text-muted-foreground bg-muted',
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <AppLayout title="Notifications" subtitle={`${unreadCount} unread notifications`}>
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={filter} onValueChange={(v) => setFilter(v as 'all' | 'unread')}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread" className="gap-2">
                Unread
                {unreadCount > 0 && (
                  <Badge className="h-5 w-5 p-0 justify-center text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" className="gap-2">
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
          </div>
        </div>

        {/* Type Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'task_assigned', 'task_completed', 'deadline_reminder', 'rework_request'] as const).map((type) => (
            <Button
              key={type}
              variant={typeFilter === type ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTypeFilter(type)}
              className="capitalize"
            >
              {type === 'all' ? 'All Types' : type.replace('_', ' ')}
            </Button>
          ))}
        </div>

        {/* Notifications List */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-380px)]">
              <div className="divide-y divide-border">
                {filteredNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">No notifications</p>
                    <p className="text-sm text-muted-foreground">
                      You're all caught up!
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((notification) => {
                    const Icon = iconMap[notification.type];
                    return (
                      <div
                        key={notification.id}
                        className={cn(
                          'flex gap-4 p-4 transition-colors hover:bg-muted/50 cursor-pointer',
                          !notification.isRead && 'bg-primary/5'
                        )}
                      >
                        <div className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                          colorMap[notification.type]
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-foreground">{notification.title}</p>
                              <p className="text-sm text-muted-foreground mt-0.5">
                                {notification.message}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-xs text-muted-foreground">
                                {formatTime(notification.createdAt)}
                              </span>
                              {!notification.isRead && (
                                <div className="h-2 w-2 rounded-full bg-primary" />
                              )}
                            </div>
                          </div>
                          {notification.projectId && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              View Project
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Notifications;
