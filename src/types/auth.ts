// Role-Based Access Control Types

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER';

export type Permission = 
  // User Management
  | 'users:create'
  | 'users:read'
  | 'users:update'
  | 'users:delete'
  | 'users:manage_admins'
  // Task Management
  | 'tasks:create'
  | 'tasks:read'
  | 'tasks:read_all'
  | 'tasks:update'
  | 'tasks:update_own'
  | 'tasks:delete'
  | 'tasks:assign'
  // Project Management
  | 'projects:create'
  | 'projects:read'
  | 'projects:read_all'
  | 'projects:update'
  | 'projects:delete'
  // Department Management
  | 'departments:create'
  | 'departments:read'
  | 'departments:update'
  | 'departments:delete'
  // Template Management
  | 'templates:create'
  | 'templates:read'
  | 'templates:update'
  | 'templates:delete'
  // Reports
  | 'reports:view'
  | 'reports:view_all'
  // Settings
  | 'settings:view'
  | 'settings:update'
  | 'settings:system'
  // Notifications
  | 'notifications:read'
  | 'notifications:manage';

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  contactNo: string;
  role: UserRole;
  permissions: Permission[];
  avatar?: string;
  department?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  hasRole: (role: UserRole) => boolean;
  hasAnyRole: (roles: UserRole[]) => boolean;
}

// Role permission mappings
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    'users:create',
    'users:read',
    'users:update',
    'users:delete',
    'users:manage_admins',
    'tasks:create',
    'tasks:read',
    'tasks:read_all',
    'tasks:update',
    'tasks:update_own',
    'tasks:delete',
    'tasks:assign',
    'projects:create',
    'projects:read',
    'projects:read_all',
    'projects:update',
    'projects:delete',
    'departments:create',
    'departments:read',
    'departments:update',
    'departments:delete',
    'templates:create',
    'templates:read',
    'templates:update',
    'templates:delete',
    'reports:view',
    'reports:view_all',
    'settings:view',
    'settings:update',
    'settings:system',
    'notifications:read',
    'notifications:manage',
  ],
  ADMIN: [
    'users:create',
    'users:read',
    'users:update',
    'tasks:create',
    'tasks:read',
    'tasks:read_all',
    'tasks:update',
    'tasks:update_own',
    'tasks:assign',
    'projects:create',
    'projects:read',
    'projects:read_all',
    'projects:update',
    'departments:read',
    'templates:read',
    'reports:view',
    'settings:view',
    'notifications:read',
  ],
  USER: [
    'tasks:read',
    'tasks:update_own',
    'projects:read',
    'departments:read',
    'notifications:read',
  ],
};

// Role display names and descriptions
export const ROLE_INFO: Record<UserRole, { label: string; description: string; color: string }> = {
  SUPER_ADMIN: {
    label: 'Super Admin',
    description: 'Full system access with user and permission management',
    color: 'hsl(var(--destructive))',
  },
  ADMIN: {
    label: 'Admin',
    description: 'Operational access with employee and task management',
    color: 'hsl(var(--primary))',
  },
  USER: {
    label: 'Employee',
    description: 'Limited access to assigned tasks and personal profile',
    color: 'hsl(var(--success))',
  },
};
