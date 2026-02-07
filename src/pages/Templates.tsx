import { useState } from 'react';
import { Plus, Copy, Edit, Trash2, FileStack } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageHeader, EmptyState } from '@/components/common';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  stages: number;
  tasks: number;
  usageCount: number;
  createdAt: Date;
}

const mockTemplates: WorkflowTemplate[] = [
  {
    id: 'tmpl-1',
    name: 'Standard Residential',
    description: 'Complete workflow for residential construction projects including design, permits, and construction phases.',
    stages: 6,
    tasks: 24,
    usageCount: 12,
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'tmpl-2',
    name: 'Commercial Building',
    description: 'Enterprise workflow for commercial construction with extended review cycles.',
    stages: 8,
    tasks: 32,
    usageCount: 5,
    createdAt: new Date('2024-02-20'),
  },
  {
    id: 'tmpl-3',
    name: 'Quick Renovation',
    description: 'Streamlined workflow for small renovation projects.',
    stages: 4,
    tasks: 12,
    usageCount: 18,
    createdAt: new Date('2024-03-10'),
  },
];

const Templates = () => {
  const [templates, setTemplates] = useState(mockTemplates);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({ name: '', description: '' });
  const [editingTemplate, setEditingTemplate] = useState<WorkflowTemplate | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const handleCreateTemplate = () => {
    if (!newTemplate.name.trim()) {
      toast.error('Please enter a template name');
      return;
    }

    const template: WorkflowTemplate = {
      id: `tmpl-${Date.now()}`,
      name: newTemplate.name,
      description: newTemplate.description,
      stages: 0,
      tasks: 0,
      usageCount: 0,
      createdAt: new Date(),
    };

    setTemplates([...templates, template]);
    setNewTemplate({ name: '', description: '' });
    setIsDialogOpen(false);
    toast.success(`Template "${newTemplate.name}" created`);
  };

  const handleDuplicate = (template: WorkflowTemplate) => {
    const duplicate: WorkflowTemplate = {
      ...template,
      id: `tmpl-${Date.now()}`,
      name: `${template.name} (Copy)`,
      usageCount: 0,
      createdAt: new Date(),
    };
    setTemplates([...templates, duplicate]);
    toast.success(`Template duplicated`);
  };

  const handleDelete = (templateId: string, templateName: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
    toast.success(`Template "${templateName}" deleted`);
  };

  const handleEditTemplate = (template: WorkflowTemplate) => {
    setEditingTemplate({ ...template });
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingTemplate || !editingTemplate.name.trim()) {
      toast.error('Template name cannot be empty');
      return;
    }
    setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? editingTemplate : t));
    setIsEditDialogOpen(false);
    setEditingTemplate(null);
    toast.success('Template updated successfully');
  };

  return (
    <AppLayout title="Templates" subtitle="Manage workflow templates">
      <div className="space-y-6">
        <PageHeader
          description="Create and manage reusable workflow templates for quick project setup."
          actions={
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  New Template
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Template</DialogTitle>
                  <DialogDescription>Create a new workflow template for your projects.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="templateName">Template Name</Label>
                    <Input
                      id="templateName"
                      placeholder="e.g., Standard Residential"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="templateDesc">Description</Label>
                    <Textarea
                      id="templateDesc"
                      placeholder="Describe the workflow..."
                      value={newTemplate.description}
                      onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateTemplate}>Create Template</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          }
        />

        {templates.length === 0 ? (
          <EmptyState
            icon={FileStack}
            title="No templates yet"
            description="Create your first workflow template to get started"
            action={
              <Button className="gap-2" onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Template
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => (
              <Card key={template.id} className="group hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <FileStack className="h-5 w-5 text-primary" />
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => handleDuplicate(template)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => handleEditTemplate(template)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <ConfirmDialog
                        trigger={
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        }
                        title="Delete Template"
                        description={`Are you sure you want to delete "${template.name}"? This action cannot be undone.`}
                        confirmText="Delete"
                        variant="destructive"
                        onConfirm={() => handleDelete(template.id, template.name)}
                      />
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {template.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">{template.stages} stages</Badge>
                    <Badge variant="secondary">{template.tasks} tasks</Badge>
                    <Badge variant="outline">Used {template.usageCount} times</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Template Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Template</DialogTitle>
              <DialogDescription>Update the template details.</DialogDescription>
            </DialogHeader>
            {editingTemplate && (
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="editTemplateName">Template Name</Label>
                  <Input
                    id="editTemplateName"
                    value={editingTemplate.name}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="editTemplateDesc">Description</Label>
                  <Textarea
                    id="editTemplateDesc"
                    value={editingTemplate.description}
                    onChange={(e) => setEditingTemplate({ ...editingTemplate, description: e.target.value })}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveEdit}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  );
};

export default Templates;
