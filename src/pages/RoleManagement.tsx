import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  SectionContainer, 
  DataTable, 
  type DataTableColumn 
} from '@/components/common';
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
import { toast } from 'sonner';
import { Shield, Plus, Edit, Save, UserCog } from 'lucide-react';
import { ROLE_INFO, ROLE_PERMISSIONS, UserRole, Permission } from '@/types/auth';
import { cn } from '@/lib/utils';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  isActive: boolean;
}

const mockAdmins: AdminUser[] = [
  { id: 'admin-1', name: 'Michael Chen', email: 'admin@levohub.com', role: 'ADMIN', department: 'Operations', isActive: true },
  { id: 'admin-2', name: 'Emily Roberts', email: 'emily@levohub.com', role: 'ADMIN', department: 'Engineering', isActive: true },
  { id: 'admin-3', name: 'David Kim', email: 'david@levohub.com', role: 'ADMIN', department: 'Design', isActive: false },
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
  const [admins, setAdmins] = useState(mockAdmins);
  const [selectedRole, setSelectedRole] = useState<UserRole>('ADMIN');
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, Permission[]>>(ROLE_PERMISSIONS);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', department: '' });
  
  // Edit admin state
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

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
    toast.success(`${ROLE_INFO[selectedRole].label} permissions have been saved.`);
  };

  const handleAddAdmin = () => {
    if (!newAdmin.name || !newAdmin.email) {
      toast.error('Please fill in all required fields.');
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
    toast.success(`${newAdmin.name} has been added as an Admin.`);
  };

  const handleToggleAdminStatus = (adminId: string) => {
    setAdmins(admins.map(admin => 
      admin.id === adminId ? { ...admin, isActive: !admin.isActive } : admin
    ));
    const admin = admins.find(a => a.id === adminId);
    toast.success(`${admin?.name} has been ${admin?.isActive ? 'deactivated' : 'activated'}.`);
  };

  const handleEditAdmin = (admin: AdminUser) => {
    setEditingAdmin({ ...admin });
    setIsEditDialogOpen(true);
  };

  const handleSaveAdminEdit = () => {
    if (!editingAdmin || !editingAdmin.name || !editingAdmin.email) {
      toast.error('Please fill in all required fields.');
      return;
    }
    setAdmins(prev => prev.map(a => a.id === editingAdmin.id ? editingAdmin : a));
    setIsEditDialogOpen(false);
    setEditingAdmin(null);
    toast.success('Admin details updated successfully.');
  };

  const adminColumns: DataTableColumn<AdminUser>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (admin) => <span className="font-medium">{admin.name}</span>,
    },
    {
      key: 'email',
      header: 'Email',
      render: (admin) => admin.email,
    },
    {
      key: 'department',
      header: 'Department',
      render: (admin) => admin.department,
    },
    {
      key: 'status',
      header: 'Status',
      render: (admin) => (
        <Badge variant={admin.isActive ? 'default' : 'secondary'}>
          {admin.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (admin) => (
        <div className="flex justify-end gap-2">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => handleEditAdmin(admin)}
          >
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
      ),
    },
  ];

  return (
    <AppLayout 
      title="Role Management"
      subtitle="Manage roles, permissions, and admin users"
    >
      <div className="space-y-6">
        {/* Admin Management Section */}
        <SectionContainer
          title="Admin Users"
          description="Manage administrators and their access"
          icon={UserCog}
          actions={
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
                  <DialogDescription>Create a new administrator account</DialogDescription>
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
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddAdmin}>Add Admin</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
          contentClassName="p-0"
        >
          <DataTable
            data={admins}
            columns={adminColumns}
            keyExtractor={(admin) => admin.id}
            className="border-0"
          />
        </SectionContainer>

        {/* Edit Admin Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Admin</DialogTitle>
              <DialogDescription>Update admin details</DialogDescription>
            </DialogHeader>
            {editingAdmin && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="editName">Full Name</Label>
                  <Input
                    id="editName"
                    value={editingAdmin.name}
                    onChange={(e) => setEditingAdmin({ ...editingAdmin, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editEmail">Email</Label>
                  <Input
                    id="editEmail"
                    type="email"
                    value={editingAdmin.email}
                    onChange={(e) => setEditingAdmin({ ...editingAdmin, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editDepartment">Department</Label>
                  <Input
                    id="editDepartment"
                    value={editingAdmin.department}
                    onChange={(e) => setEditingAdmin({ ...editingAdmin, department: e.target.value })}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveAdminEdit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Permission Management Section */}
        {/* <SectionContainer
          title="Role Permissions"
          description="Configure permissions for each role"
          icon={Shield}
          actions={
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
          }
        >
          <div className="space-y-6">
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
          </div>
        </SectionContainer> */}

        {/* Role Overview */}
        {/* <div className="grid gap-4 md:grid-cols-3">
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
        </div> */}
      </div>
    </AppLayout>
  );
};

export default RoleManagement;
