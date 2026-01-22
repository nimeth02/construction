import { Bell, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Notification } from '@/types';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface NotificationsWidgetProps {
  notifications: Notification[];
  className?: string;
}

const iconMap = {
  task_assigned: Bell,
  task_completed: CheckCircle2,
  deadline_reminder: Clock,
  rework_request: AlertCircle,
  system: Bell,
};

const colorMap = {
  task_assigned: 'text-info',
  task_completed: 'text-success',
  deadline_reminder: 'text-warning',
  rework_request: 'text-destructive',
  system: 'text-muted-foreground',
};

export function NotificationsWidget({ notifications, className }: NotificationsWidgetProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Recent Notifications</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/notifications">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[300px]">
          <div className="divide-y divide-border">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Bell className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => {
                const Icon = iconMap[notification.type];
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      'flex gap-3 p-4 transition-colors hover:bg-muted/50',
                      !notification.isRead && 'bg-primary/5'
                    )}
                  >
                    <div className={cn('mt-0.5', colorMap[notification.type])}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-sm text-foreground">{notification.title}</p>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatTime(notification.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                        {notification.message}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
