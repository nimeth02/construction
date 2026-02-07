import { useState } from 'react';
import { Bell, CheckCheck, Clock, CheckCircle2, AlertCircle, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { SearchInput, FilterTabs, EmptyState, SectionContainer } from '@/components/common';
import { toast } from 'sonner';
import { mockNotifications } from '@/data/mockData';
import type { Notification, NotificationType } from '@/types';
import { cn } from '@/lib/utils';

const Notifications = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [typeFilter, setTypeFilter] = useState<NotificationType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);

  const filteredNotifications = notifications.filter(notification => {
    const matchesRead = filter === 'all' || !notification.isRead;
    const matchesType = typeFilter === 'all' || notification.type === typeFilter;
    const matchesSearch = notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRead && matchesType && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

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

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    toast.success('All notifications marked as read');
  };

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    setNotifications(prev => prev.map(n => 
      n.id === notification.id ? { ...n, isRead: true } : n
    ));

    // Navigate if project-linked
    if (notification.projectId) {
      navigate(`/projects/${notification.projectId}`);
    } else if (notification.taskId) {
      navigate('/tasks');
    }
  };

  const handleViewProject = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    navigate(`/projects/${projectId}`);
  };

  const filterOptions = [
    { value: 'all' as const, label: 'All' },
    { value: 'unread' as const, label: `Unread (${unreadCount})` },
  ];

  return (
    <AppLayout title="Notifications" subtitle={`${unreadCount} unread notifications`}>
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs
            value={filter}
            onValueChange={(v) => setFilter(v as 'all' | 'unread')}
            options={filterOptions}
          />

          <div className="flex items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search notifications..."
              className="flex-1 sm:w-64"
            />
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
            >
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
        <SectionContainer
          title={`${filteredNotifications.length} notification${filteredNotifications.length !== 1 ? 's' : ''}`}
          contentClassName="p-0"
        >
          <ScrollArea className="h-[calc(100vh-380px)]">
            <div className="divide-y divide-border">
              {filteredNotifications.length === 0 ? (
                <EmptyState
                  icon={Bell}
                  title="No notifications"
                  description="You're all caught up!"
                  className="border-none"
                />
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
                      onClick={() => handleNotificationClick(notification)}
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
                          <Badge 
                            variant="outline" 
                            className="mt-2 text-xs cursor-pointer hover:bg-accent"
                            onClick={(e) => handleViewProject(e, notification.projectId!)}
                          >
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
        </SectionContainer>
      </div>
    </AppLayout>
  );
};

export default Notifications;
