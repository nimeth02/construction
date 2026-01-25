import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Shield, Plus, Edit, Trash2, Save, Users, UserCog } from 'lucide-react';
import { ROLE_INFO, ROLE_PERMISSIONS, UserRole, Permission } from '@/types/auth';
import { PermissionGate } from '@/components/auth/RoleGuard';

// Mock data for admins
const mockAdmins = [
  { id: 'admin-1', name: 'Michael Chen', email: 'admin@levohub.com', role: 'ADMIN' as UserRole, department: 'Operations', isActive: true },
  { id: 'admin-2', name: 'Emily Roberts', email: 'emily@levohub.com', role: 'ADMIN' as UserRole, department: 'Engineering', isActive: true },
  { id: 'admin-3', name: 'David Kim', email: 'david@levohub.com', role: 'ADMIN' as UserRole, department: 'Design', isActive: false },
];

const allPermissions: Permission[] = [
  'users:create', 'users:read', 'users:update', 'users:delete', 'users:manage_admins',
  'tasks:create', 'tasks:read', 'tasks:read_all', 'tasks:update', 'tasks:update_own', 'tasks:delete', 'tasks:assign',
  'projects:create', 'projects:read', 'projects:read_all', 'projects:update', 'projects:delete',
  'departments:create', 'departments:read', 'departments:update', 'departments:delete',
  'templates:create', 'templates:read', 'templates:update', 'templates:delete',
  'reports:view', 'reports:view_all',
  'settings:view', 'settings:update', 'settings:system',
  'notifications:read', 'notifications:manage',
];

const permissionCategories = {
  'User Management': ['users:create', 'users:read', 'users:update', 'users:delete', 'users:manage_admins'],
  'Task Management': ['tasks:create', 'tasks:read', 'tasks:read_all', 'tasks:update', 'tasks:update_own', 'tasks:delete', 'tasks:assign'],
  'Project Management': ['projects:create', 'projects:read', 'projects:read_all', 'projects:update', 'projects:delete'],
  'Configuration': ['departments:create', 'departments:read', 'departments:update', 'departments:delete', 'templates:create', 'templates:read', 'templates:update', 'templates:delete'],
  'System': ['reports:view', 'reports:view_all', 'settings:view', 'settings:update', 'settings:system', 'notifications:read', 'notifications:manage'],
};

const RoleManagement = () => {
  const { toast } = useToast();
  const [admins, setAdmins] = useState(mockAdmins);
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, Permission[]>>(ROLE_PERMISSIONS);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', department: '' });

  const handleTogglePermission = (role: UserRole, permission: Permission) => {
    setRolePermissions(prev => {
      const current = prev[role];
      const updated = current.includes(permission)
        ? current.filter(p => p !== permission)
        : [...current, permission];
      return { ...prev, [role]: updated };
    });
  };

  const handleSavePermissions = () => {
    toast({
      title: 'Permissions Updated',
      description: `${ROLE_INFO[selectedRole].label} permissions have been saved.`,
    });
  };

  const handleAddAdmin = () => {
    if (!newAdmin.name || !newAdmin.email) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setAdmins([
      ...admins,
      {
        id: `admin-${Date.now()}`,
        ...newAdmin,
        role: 'ADMIN' as UserRole,
        isActive: true,
      },
    ]);
    setNewAdmin({ name: '', email: '', department: '' });
    setIsAddDialogOpen(false);
    toast({
      title: 'Admin Added',
      description: `${newAdmin.name} has been added as an Admin.`,
    });
  };

  const handleToggleAdminStatus = (adminId: string) => {
    setAdmins(admins.map(admin => 
      admin.id === adminId ? { ...admin, isActive: !admin.isActive } : admin
    ));
  };

  return (
    <AppLayout 
      title="Role Management"
      subtitle="Manage roles, permissions, and admin users"
    >
      <div className="space-y-6">
        {/* Admin Management Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="h-5 w-5" />
                  Admin Users
                </CardTitle>
                <CardDescription>
                  Manage administrators and their access
                </CardDescription>
              </div>
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Admin
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Admin</DialogTitle>
                    <DialogDescription>
                      Create a new administrator account
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={newAdmin.name}
                        onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                        placeholder="Enter full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newAdmin.email}
                        onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                        placeholder="Enter email address"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        value={newAdmin.department}
                        onChange={(e) => setNewAdmin({ ...newAdmin, department: e.target.value })}
                        placeholder="Enter department"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddAdmin}>Add Admin</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {admins.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell className="font-medium">{admin.name}</TableCell>
                    <TableCell>{admin.email}</TableCell>
                    <TableCell>{admin.department}</TableCell>
                    <TableCell>
                      <Badge variant={admin.isActive ? 'default' : 'secondary'}>
                        {admin.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => handleToggleAdminStatus(admin.id)}
                        >
                          <Switch checked={admin.isActive} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Permission Management Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Role Permissions
                </CardTitle>
                <CardDescription>
                  Configure permissions for each role
                </CardDescription>
              </div>
              <div className="flex items-center gap-4">
                <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as UserRole)}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                    <SelectItem value="USER">Employee</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={handleSavePermissions}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {Object.entries(permissionCategories).map(([category, permissions]) => (
              <div key={category}>
                <h4 className="text-sm font-semibold mb-3">{category}</h4>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {permissions.map((permission) => {
                    const isEnabled = rolePermissions[selectedRole]?.includes(permission as Permission);
                    const isSuperAdminOnly = permission === 'users:manage_admins' || permission === 'settings:system';
                    
                    return (
                      <div 
                        key={permission}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border",
                          isEnabled ? "bg-primary/5 border-primary/20" : "bg-muted/30"
                        )}
                      >
                        <span className="text-sm">
                          {permission.replace(/_/g, ' ').replace(/:/g, ': ')}
                        </span>
                        <Switch
                          checked={isEnabled}
                          onCheckedChange={() => handleTogglePermission(selectedRole, permission as Permission)}
                          disabled={isSuperAdminOnly}
                        />
                      </div>
                    );
                  })}
                </div>
                <Separator className="mt-4" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Role Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          {(Object.keys(ROLE_INFO) as UserRole[]).map((role) => {
            const info = ROLE_INFO[role];
            const permCount = rolePermissions[role]?.length || 0;
            
            return (
              <Card key={role}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="flex h-10 w-10 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${info.color}20` }}
                    >
                      <Shield className="h-5 w-5" style={{ color: info.color }} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{info.label}</CardTitle>
                      <CardDescription className="text-xs">
                        {permCount} permissions
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{info.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
};

// Add cn import
import { cn } from '@/lib/utils';

export default RoleManagement;
