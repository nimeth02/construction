import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  ListTodo, 
  Users, 
  Building2, 
  Settings, 
  Bell,
  FileStack,
  Shield,
  UserCircle,
  LogOut,
  ChevronDown,
  BarChart3
} from 'lucide-react';
import levoLogoIcon from '@/assets/levo-logo-icon.png';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { ROLE_INFO, Permission } from '@/types/auth';

interface NavItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  requiredPermissions?: Permission[];
}

// Navigation items with permission requirements
const mainNavItems: NavItem[] = [
  { title: 'Dashboard', icon: LayoutDashboard, href: '/', requiredPermissions: ['projects:read_all'] },
  { title: 'My Tasks', icon: ListTodo, href: '/my-tasks' },
  { title: 'Projects', icon: FolderKanban, href: '/projects', requiredPermissions: ['projects:read_all'] },
  { title: 'All Tasks', icon: ListTodo, href: '/tasks', requiredPermissions: ['tasks:read_all'] },
  { title: 'Notifications', icon: Bell, href: '/notifications' },
];

const managementNavItems: NavItem[] = [
  { title: 'Departments', icon: Building2, href: '/departments', requiredPermissions: ['departments:update'] },
  { title: 'Templates', icon: FileStack, href: '/templates', requiredPermissions: ['templates:update'] },
  { title: 'Users', icon: Users, href: '/users', requiredPermissions: ['users:read'] },
  { title: 'Settings', icon: Settings, href: '/settings', requiredPermissions: ['settings:view'] },
];

const reportsNavItems: NavItem[] = [
  { title: 'Task Performance', icon: BarChart3, href: '/reports/task-performance', requiredPermissions: ['tasks:read_all'] },
];

const superAdminNavItems: NavItem[] = [
  { title: 'Role Management', icon: Shield, href: '/roles', requiredPermissions: ['users:manage_admins'] },
];

export function AppSidebar() {
  const location = useLocation();
  const { user, logout, hasAnyPermission } = useAuth();

  if (!user) return null;

  const roleInfo = ROLE_INFO[user.role];

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  const filterNavItems = (items: NavItem[]) => {
    return items.filter(item => {
      if (!item.requiredPermissions) return true;
      return hasAnyPermission(item.requiredPermissions);
    });
  };

  const visibleMainNav = filterNavItems(mainNavItems);
  const visibleManagementNav = filterNavItems(managementNavItems);
  const visibleReportsNav = filterNavItems(reportsNavItems);
  const visibleSuperAdminNav = filterNavItems(superAdminNavItems);

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <Link to={user.role === 'USER' ? '/my-tasks' : '/'} className="flex items-center gap-3">
          <img 
            src={levoLogoIcon} 
            alt="LEVO Design" 
            className="h-10 w-10 object-contain"
          />
          <div className="flex flex-col">
            <span className="text-lg font-bold text-sidebar-foreground">LevoHub</span>
            <span className="text-xs text-muted-foreground">Workflow Management</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wide text-muted-foreground">
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleMainNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      'transition-colors',
                      isActive(item.href) && 'bg-sidebar-accent text-sidebar-accent-foreground'
                    )}
                  >
                    <Link to={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Management Navigation - Only show if user has access to any items */}
        {visibleManagementNav.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wide text-muted-foreground">
              Management
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleManagementNav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      className={cn(
                        'transition-colors',
                        isActive(item.href) && 'bg-sidebar-accent text-sidebar-accent-foreground'
                      )}
                    >
                      <Link to={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Reports Navigation */}
        {visibleReportsNav.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wide text-muted-foreground">
              Reports
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleReportsNav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      className={cn(
                        'transition-colors',
                        isActive(item.href) && 'bg-sidebar-accent text-sidebar-accent-foreground'
                      )}
                    >
                      <Link to={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Super Admin Navigation */}
        {visibleSuperAdminNav.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wide text-muted-foreground">
              System
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleSuperAdminNav.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      className={cn(
                        'transition-colors',
                        isActive(item.href) && 'bg-sidebar-accent text-sidebar-accent-foreground'
                      )}
                    >
                      <Link to={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-3 rounded-lg p-2 hover:bg-sidebar-accent transition-colors">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-medium text-sidebar-foreground">{user.name}</span>
                <Badge 
                  variant="outline" 
                  className="text-[10px] px-1.5 py-0"
                  style={{ 
                    borderColor: roleInfo.color,
                    color: roleInfo.color,
                  }}
                >
                  {roleInfo.label}
                </Badge>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile" className="cursor-pointer">
                <UserCircle className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={logout}
              className="text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
