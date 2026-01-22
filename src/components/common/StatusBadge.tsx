import { Badge } from '@/components/ui/badge';
import type { TaskStatus, TaskPriority, ProjectStatus } from '@/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: TaskStatus | ProjectStatus;
  className?: string;
}

const statusConfig: Record<TaskStatus | ProjectStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-status-pending/20 text-status-pending border-status-pending/30' },
  in_progress: { label: 'In Progress', className: 'bg-status-in-progress/20 text-status-in-progress border-status-in-progress/30' },
  done: { label: 'Done', className: 'bg-status-done/20 text-status-done border-status-done/30' },
  rework_requested: { label: 'Rework', className: 'bg-status-rework/20 text-status-rework border-status-rework/30' },
  on_hold: { label: 'On Hold', className: 'bg-status-hold/20 text-status-hold border-status-hold/30' },
  ongoing: { label: 'Ongoing', className: 'bg-status-in-progress/20 text-status-in-progress border-status-in-progress/30' },
  completed: { label: 'Completed', className: 'bg-status-done/20 text-status-done border-status-done/30' },
  cancelled: { label: 'Cancelled', className: 'bg-status-hold/20 text-status-hold border-status-hold/30' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge 
      variant="outline" 
      className={cn('font-medium', config.className, className)}
    >
      {config.label}
    </Badge>
  );
}

interface PriorityBadgeProps {
  priority: TaskPriority;
  className?: string;
}

const priorityConfig: Record<TaskPriority, { label: string; className: string }> = {
  high: { label: 'High', className: 'bg-priority-high/20 text-priority-high border-priority-high/30' },
  medium: { label: 'Medium', className: 'bg-priority-medium/20 text-priority-medium border-priority-medium/30' },
  low: { label: 'Low', className: 'bg-priority-low/20 text-priority-low border-priority-low/30' },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  
  return (
    <Badge 
      variant="outline" 
      className={cn('font-medium', config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
