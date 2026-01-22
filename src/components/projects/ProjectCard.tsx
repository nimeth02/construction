import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import type { Project } from '@/types';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
  className?: string;
}

export function ProjectCard({ project, className }: ProjectCardProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isDeadlineSoon = project.upcomingDeadline && 
    new Date(project.upcomingDeadline) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

  return (
    <Card className={cn('group transition-all hover:shadow-lg', className)}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge status={project.status} />
              {!project.advancePaid && (
                <span className="text-xs text-destructive font-medium">Payment Pending</span>
              )}
            </div>
            <Link 
              to={`/projects/${project.id}`}
              className="text-lg font-semibold text-card-foreground hover:text-primary transition-colors"
            >
              {project.title}
            </Link>
            <p className="text-sm text-muted-foreground mt-0.5">{project.clientName}</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            asChild
          >
            <Link to={`/projects/${project.id}`}>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {project.siteAddress && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">{project.siteAddress}</span>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {project.completedTasks} of {project.taskCount} tasks completed
          </p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            {project.coordinator && (
              <Avatar className="h-7 w-7">
                <AvatarImage src={project.coordinator.avatar} />
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  {project.coordinator.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="flex items-center text-xs text-muted-foreground gap-1">
              <Users className="h-3.5 w-3.5" />
              <span>Coordinator</span>
            </div>
          </div>

          {project.upcomingDeadline && (
            <div className={cn(
              'flex items-center gap-1 text-xs',
              isDeadlineSoon ? 'text-destructive' : 'text-muted-foreground'
            )}>
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDate(project.upcomingDeadline)}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
