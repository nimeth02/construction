import { Calendar, Clock, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface UpcomingDeadlinesWidgetProps {
  tasks: Task[];
  className?: string;
}

export function UpcomingDeadlinesWidget({ tasks, className }: UpcomingDeadlinesWidgetProps) {
  const sortedTasks = [...tasks]
    .filter(t => t.dueDate && t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);

  const getDaysUntilDue = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getDeadlineColor = (dueDate: string) => {
    const days = getDaysUntilDue(dueDate);
    if (days < 0) return 'text-destructive';
    if (days <= 1) return 'text-status-rework';
    if (days <= 3) return 'text-warning';
    return 'text-muted-foreground';
  };

  const formatDeadline = (dueDate: string) => {
    const days = getDaysUntilDue(dueDate);
    if (days < 0) return `${Math.abs(days)}d overdue`;
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return `${days} days left`;
  };

  return (
    <Card className={cn(className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Upcoming Deadlines
        </CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/tasks">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[280px]">
          <div className="divide-y divide-border">
            {sortedTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Clock className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
              </div>
            ) : (
              sortedTasks.map((task) => {
                const isOverdue = getDaysUntilDue(task.dueDate!) < 0;
                return (
                  <div
                    key={task.id}
                    className={cn(
                      'flex items-center gap-3 p-4 transition-colors hover:bg-muted/50',
                      isOverdue && 'bg-destructive/5'
                    )}
                  >
                    {isOverdue && (
                      <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge status={task.status} className="text-xs py-0" />
                        <span className={cn('text-xs', getDeadlineColor(task.dueDate!))}>
                          {formatDeadline(task.dueDate!)}
                        </span>
                      </div>
                    </div>
                    {task.assignedUser && (
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={task.assignedUser.avatar} />
                        <AvatarFallback className="text-xs bg-muted">
                          {task.assignedUser.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
