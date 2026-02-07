import { useState } from 'react';
import { ListTodo, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/context/AuthContext';
import { mockTasks } from '@/data/mockData';
import { TaskCard } from '@/components/tasks/TaskCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { SearchInput, FilterTabs, EmptyState } from '@/components/common';
import { toast } from 'sonner';
import type { Task, TaskStatus } from '@/types';

const MyTasks = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter tasks assigned to the current user
  const initialTasks = mockTasks.filter(task => 
    task.assignedUserId === user?.userId || 
    (user?.role === 'USER' && task.assignedUserId === 'user-1')
  );

  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const taskCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  const filterOptions = [
    { value: 'all', label: 'All', count: taskCounts.all },
    { value: 'pending', label: 'Pending', count: taskCounts.pending },
    { value: 'in_progress', label: 'In Progress', count: taskCounts.in_progress },
    { value: 'done', label: 'Done', count: taskCounts.done },
  ];

  const handleMarkDone = (task: Task) => {
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'done' as TaskStatus } : t));
    toast.success(`"${task.title}" marked as done`);
  };

  const handleEdit = (task: Task) => {
    toast.info(`Edit task "${task.title}" coming soon`, {
      description: 'Feature ready for backend integration',
    });
  };

  const handleReassign = (task: Task) => {
    toast.info(`Reassign "${task.title}" coming soon`, {
      description: 'Feature ready for backend integration',
    });
  };

  const handleRequestRework = (task: Task) => {
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'pending' as TaskStatus } : t));
    toast.warning(`Rework requested for "${task.title}"`);
  };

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
              <TaskCard
                key={task.id}
                task={task}
                onMarkDone={() => handleMarkDone(task)}
                onEdit={() => handleEdit(task)}
                onReassign={() => handleReassign(task)}
                onRequestRework={() => handleRequestRework(task)}
              />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default MyTasks;
