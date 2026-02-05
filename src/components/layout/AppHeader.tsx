import { Bell, Search, LogOut, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { mockNotifications } from '@/data/mockData';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog';
import { useAuth } from '@/contexts/AuthContext';
import { PermissionGate } from '@/components/auth/RoleGuard';
import type { NotificationType } from '@/types';
import { cn } from '@/lib/utils';

const iconMap: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  task_assigned: Bell,
  task_completed: CheckCircle2,
  deadline_reminder: Clock,
  rework_request: AlertCircle,
  system: Bell,
};

const colorMap: Record<NotificationType, string> = {
  task_assigned: 'text-info',
  task_completed: 'text-success',
  deadline_reminder: 'text-warning',
  rework_request: 'text-destructive',
  system: 'text-muted-foreground',
};

const bgColorMap: Record<NotificationType, string> = {
  task_assigned: 'bg-info/10',
  task_completed: 'bg-success/10',
  deadline_reminder: 'bg-warning/10',
  rework_request: 'bg-destructive/10',
  system: 'bg-muted',
};

interface AppHeaderProps {
  title: string;
  subtitle?: string;
}

export function AppHeader({ title, subtitle }: AppHeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const unreadCount = mockNotifications.filter(n => !n.isRead).length;

  const handleNotificationClick = (notificationId: string) => {
    navigate('/notifications', { state: { highlightId: notificationId } });
  };

  return (
    <header className="sticky top-0 z-40 flex shrink-0 items-center gap-4 border-b border-border bg-card/80 px-4 backdrop-blur-sm lg:px-6 pt-safe min-h-16">
      <SidebarTrigger className="lg:hidden" />
      
      <div className="flex flex-1 items-center gap-4">
        <div className="hidden flex-col sm:flex">
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        {/* Search - Only for Admin/Super Admin */}
        <PermissionGate requiredPermissions={['projects:read_all']}>
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search projects..."
              className="w-64 pl-9"
            />
          </div>
        </PermissionGate>

        {/* Create Project - Only for users with permission */}
        <PermissionGate requiredPermissions={['projects:create']}>
          <CreateProjectDialog />
        </PermissionGate>

        <ThemeToggle />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <Badge 
                  className="absolute -right-1 -top-1 h-5 w-5 justify-center rounded-full p-0 text-xs"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              <Link to="/notifications" className="text-xs font-normal text-primary hover:underline">
                View all
              </Link>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {mockNotifications.slice(0, 3).map((notification) => {
              const Icon = iconMap[notification.type];
              return (
                <DropdownMenuItem 
                  key={notification.id} 
                  className={cn(
                    "flex items-start gap-3 p-3 cursor-pointer",
                    !notification.isRead && 'bg-primary/5'
                  )}
                  onClick={() => handleNotificationClick(notification.id)}
                >
                  <div className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full mt-0.5',
                    bgColorMap[notification.type]
                  )}>
                    <Icon className={cn('h-4 w-4', colorMap[notification.type])} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm block">{notification.title}</span>
                    <span className="text-xs text-muted-foreground line-clamp-1">{notification.message}</span>
                  </div>
                  {!notification.isRead && (
                    <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1" />
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Mobile Logout Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="lg:hidden"
          onClick={logout}
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
