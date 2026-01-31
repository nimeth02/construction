import { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionContainerProps {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  noPadding?: boolean;
}

export function SectionContainer({ 
  title, 
  description, 
  icon: Icon,
  actions, 
  children, 
  className,
  contentClassName,
  noPadding = false
}: SectionContainerProps) {
  const hasHeader = title || description || actions;
  
  return (
    <Card className={className}>
      {hasHeader && (
        <CardHeader className={cn(noPadding && 'pb-0')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
              <div>
                {title && <CardTitle>{title}</CardTitle>}
                {description && <CardDescription>{description}</CardDescription>}
              </div>
            </div>
            {actions && (
              <div className="flex items-center gap-2">
                {actions}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className={cn(
        !hasHeader && 'pt-6',
        noPadding && 'p-0',
        contentClassName
      )}>
        {children}
      </CardContent>
    </Card>
  );
}
