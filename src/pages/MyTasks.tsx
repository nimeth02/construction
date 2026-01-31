import { useState } from 'react';
import { ListTodo, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/contexts/AuthContext';
import { mockTasks } from '@/data/mockData';
import { TaskCard } from '@/components/tasks/TaskCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { SearchInput, FilterTabs, EmptyState } from '@/components/common';

const MyTasks = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter tasks assigned to the current user
  const myTasks = mockTasks.filter(task => 
    task.assignedUserId === user?.userId || 
    // For demo purposes, show tasks assigned to 'user-1' role users
    (user?.role === 'USER' && task.assignedUserId === 'user-1')
  );

  const filteredTasks = myTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const taskCounts = {
    all: myTasks.length,
    pending: myTasks.filter(t => t.status === 'pending').length,
    in_progress: myTasks.filter(t => t.status === 'in_progress').length,
    done: myTasks.filter(t => t.status === 'done').length,
  };

  const filterOptions = [
    { value: 'all', label: 'All', count: taskCounts.all },
    { value: 'pending', label: 'Pending', count: taskCounts.pending },
    { value: 'in_progress', label: 'In Progress', count: taskCounts.in_progress },
    { value: 'done', label: 'Done', count: taskCounts.done },
  ];

  return (
    <AppLayout 
      title="My Tasks"
      subtitle="View and manage your assigned tasks"
    >
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Assigned"
            value={taskCounts.all}
            description="Tasks assigned to you"
            icon={ListTodo}
          />
          <StatCard
            title="Pending"
            value={taskCounts.pending}
            description="Awaiting action"
            icon={Clock}
          />
          <StatCard
            title="In Progress"
            value={taskCounts.in_progress}
            description="Currently working on"
            icon={AlertCircle}
          />
          <StatCard
            title="Completed"
            value={taskCounts.done}
            description="Tasks finished"
            icon={CheckCircle2}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={filterOptions}
            className="w-full sm:w-auto"
          />

          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search tasks..."
            className="w-full sm:w-64"
          />
        </div>

        {/* Task Grid */}
        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks found"
            description={searchQuery ? 'Try adjusting your search terms' : 'You have no tasks assigned yet'}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default MyTasks;
