import { 
  FolderKanban, 
  ListTodo, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  TrendingUp,
  Users,
  Shield
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { NotificationsWidget } from '@/components/dashboard/NotificationsWidget';
import { RecentProjectsWidget } from '@/components/dashboard/RecentProjectsWidget';
import { UpcomingDeadlinesWidget } from '@/components/dashboard/UpcomingDeadlinesWidget';
import { 
  mockProjects, 
  mockTasks, 
  mockNotifications, 
  mockDashboardStats,
  mockUsers
} from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { PermissionGate } from '@/components/auth/RoleGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ROLE_INFO } from '@/types/auth';

const Dashboard = () => {
  const { user } = useAuth();
  const activeProjects = mockProjects.filter(p => p.status === 'ongoing');
  
  if (!user) return null;

  const roleInfo = ROLE_INFO[user.role];

  return (
    <AppLayout 
      title={`Welcome back, ${user.name.split(' ')[0]}`}
      subtitle="Here's what's happening with your projects today"
    >
      <div className="space-y-6">
        {/* Role Indicator Banner */}
        <Card className="border-l-4" style={{ borderLeftColor: roleInfo.color }}>
          <CardContent className="flex items-center gap-4 py-4">
            <div 
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: `${roleInfo.color}20` }}
            >
              <Shield className="h-5 w-5" style={{ color: roleInfo.color }} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{roleInfo.label} Dashboard</span>
                <Badge variant="outline" style={{ borderColor: roleInfo.color, color: roleInfo.color }}>
                  {user.role.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{roleInfo.description}</p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Projects"
            value={mockDashboardStats.totalProjects}
            description="All time projects"
            icon={FolderKanban}
            trend="up"
            trendValue="+2 this month"
          />
          <StatCard
            title="Active Projects"
            value={mockDashboardStats.activeProjects}
            description="Currently in progress"
            icon={TrendingUp}
          />
          <StatCard
            title="Pending Tasks"
            value={mockDashboardStats.pendingTasks}
            description="Awaiting action"
            icon={ListTodo}
            trend="neutral"
          />
          <StatCard
            title="Completed"
            value={mockDashboardStats.completedProjects}
            description="Projects delivered"
            icon={CheckCircle2}
            trend="up"
            trendValue="+1 this week"
          />
        </div>

        {/* Super Admin Only: User Statistics */}
        <PermissionGate allowedRoles={['SUPER_ADMIN']}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{mockUsers.length}</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Admins</CardTitle>
                <Shield className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockUsers.filter(u => u.role === 'admin' || u.role === 'coordinator').length}
                </div>
                <p className="text-xs text-muted-foreground">Admin accounts</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockUsers.filter(u => u.isActive).length}
                </div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
          </div>
        </PermissionGate>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Projects - Takes 2 columns */}
          <div className="lg:col-span-2">
            <RecentProjectsWidget projects={activeProjects} />
          </div>

          {/* Right Column - Notifications & Deadlines */}
          <div className="space-y-6">
            <UpcomingDeadlinesWidget tasks={mockTasks} />
            <NotificationsWidget notifications={mockNotifications} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
