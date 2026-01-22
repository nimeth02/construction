import { Calendar, MoreVertical, User, Paperclip } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onMarkDone?: () => void;
  onEdit?: () => void;
  onReassign?: () => void;
  onRequestRework?: () => void;
  className?: string;
}

export function TaskCard({ 
  task, 
  onMarkDone, 
  onEdit, 
  onReassign, 
  onRequestRework,
  className 
}: TaskCardProps) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';
  
  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <Card className={cn(
      'group cursor-pointer transition-all hover:shadow-md',
      isOverdue && 'border-destructive/50',
      className
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-card-foreground truncate">{task.title}</h4>
            {task.description && (
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{task.description}</p>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {task.status !== 'done' && (
                <DropdownMenuItem onClick={onMarkDone}>
                  Mark as Done
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onEdit}>Edit Task</DropdownMenuItem>
              <DropdownMenuItem onClick={onReassign}>Reassign</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onRequestRework} className="text-destructive">
                Request Rework
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            {task.assignedUser ? (
              <div className="flex items-center gap-1.5">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={task.assignedUser.avatar} />
                  <AvatarFallback className="text-[10px] bg-muted">
                    {task.assignedUser.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate max-w-[100px]">{task.assignedUser.name}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Unassigned</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {task.attachments.length > 0 && (
              <div className="flex items-center gap-1">
                <Paperclip className="h-3.5 w-3.5" />
                <span>{task.attachments.length}</span>
              </div>
            )}
            {task.dueDate && (
              <div className={cn(
                'flex items-center gap-1',
                isOverdue && 'text-destructive'
              )}>
                <Calendar className="h-3.5 w-3.5" />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
