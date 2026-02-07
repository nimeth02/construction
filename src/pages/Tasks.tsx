import { useState } from 'react';
import { Filter, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { TaskCard } from '@/components/tasks/TaskCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SearchInput, FilterTabs, EmptyState } from '@/components/common';
import { toast } from 'sonner';
import { mockTasks, mockProjects } from '@/data/mockData';
import type { Task, TaskStatus } from '@/types';

const Tasks = () => {
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tasks, setTasks] = useState<Task[]>(mockTasks);

  const filteredTasks = tasks.filter(task => {
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesProject = projectFilter === 'all' || task.projectId === projectFilter;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesProject && matchesSearch;
  });

  const taskCounts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  const filterOptions = [
    { value: 'all' as const, label: 'All', count: taskCounts.all },
    { value: 'pending' as const, label: 'Pending', count: taskCounts.pending },
    { value: 'in_progress' as const, label: 'In Progress', count: taskCounts.in_progress },
    { value: 'done' as const, label: 'Done', count: taskCounts.done },
  ];

  const handleNewTask = () => {
    toast.info('Create task dialog coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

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
    <AppLayout title="Tasks" subtitle={`${filteredTasks.length} tasks`}>
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as TaskStatus | 'all')}
            options={filterOptions}
          />

          <div className="flex items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search tasks..."
              className="flex-1 sm:w-64"
            />
            
            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger className="w-40">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Projects</SelectItem>
                {mockProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button className="gap-2" onClick={handleNewTask}>
              <Plus className="h-4 w-4" />
              New Task
            </Button>
          </div>
        </div>

        {/* Tasks Grid */}
        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No tasks found"
            description="Try adjusting your search or filter"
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

export default Tasks;
