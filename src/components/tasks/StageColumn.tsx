import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskCard } from './TaskCard';
import type { Task, Stage } from '@/types';
import { cn } from '@/lib/utils';

interface StageColumnProps {
  stage: Stage;
  tasks: Task[];
  onAddTask?: () => void;
  onTaskClick?: (task: Task) => void;
  className?: string;
}

export function StageColumn({ stage, tasks, onAddTask, onTaskClick, className }: StageColumnProps) {
  const completedCount = tasks.filter(t => t.status === 'done').length;
  
  return (
    <div className={cn('flex flex-col min-w-[320px] max-w-[360px]', className)}>
      <div className="flex items-center justify-between rounded-t-lg bg-muted/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground">{stage.name}</h3>
          <span className="text-sm text-muted-foreground">
            ({completedCount}/{tasks.length})
          </span>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onAddTask}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="flex-1 space-y-3 rounded-b-lg border border-t-0 border-border bg-card/50 p-3">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-muted-foreground">No tasks in this stage</p>
            <Button variant="ghost" size="sm" className="mt-2" onClick={onAddTask}>
              <Plus className="mr-1 h-4 w-4" />
              Add Task
            </Button>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={() => onTaskClick?.(task)}
            />
          ))
        )}
      </div>
    </div>
  );
}
