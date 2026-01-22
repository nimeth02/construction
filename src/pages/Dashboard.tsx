import { 
  FolderKanban, 
  ListTodo, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  TrendingUp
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
  currentUser 
} from '@/data/mockData';

const Dashboard = () => {
  const activeProjects = mockProjects.filter(p => p.status === 'ongoing');

  return (
    <AppLayout 
      title={`Welcome back, ${currentUser.name.split(' ')[0]}`}
      subtitle="Here's what's happening with your projects today"
    >
      <div className="space-y-6">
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
