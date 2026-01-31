import { Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { UserRole, ROLE_INFO } from '@/types/auth';

interface RoleBadgeProps {
  role: UserRole | string;
  showIcon?: boolean;
  className?: string;
}

// Legacy role colors for user roles from mock data
const legacyRoleColors: Record<string, string> = {
  admin: 'bg-destructive/10 text-destructive border-destructive/30',
  coordinator: 'bg-primary/10 text-primary border-primary/30',
  architect: 'bg-info/10 text-info border-info/30',
  employee: 'bg-muted text-muted-foreground border-border',
};

export function RoleBadge({ role, showIcon = true, className }: RoleBadgeProps) {
  // Check if it's a new role type (UserRole)
  const roleInfo = ROLE_INFO[role as UserRole];
  
  if (roleInfo) {
    return (
      <Badge 
        variant="outline" 
        className={cn('gap-1 font-medium', className)}
        style={{ 
          borderColor: roleInfo.color,
          color: roleInfo.color,
          backgroundColor: `${roleInfo.color}10`
        }}
      >
        {showIcon && <Shield className="h-3 w-3" />}
        {roleInfo.label}
      </Badge>
    );
  }
  
  // Fallback for legacy role strings
  const legacyColors = legacyRoleColors[role] || legacyRoleColors.employee;
  
  return (
    <Badge 
      variant="outline" 
      className={cn('gap-1 font-medium capitalize', legacyColors, className)}
    >
      {showIcon && <Shield className="h-3 w-3" />}
      {role}
    </Badge>
  );
}
