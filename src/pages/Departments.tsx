import { useState } from 'react';
import { Plus, Edit, Trash2, GripVertical, ChevronDown, ChevronRight } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { toast } from 'sonner';
import { mockDepartments } from '@/data/mockData';

const Departments = () => {
  const [departments, setDepartments] = useState(mockDepartments);
  const [expandedDepts, setExpandedDepts] = useState<string[]>(['dept-1', 'dept-2']);
  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);
  const [isAddStageOpen, setIsAddStageOpen] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [newDeptName, setNewDeptName] = useState('');
  const [newStageName, setNewStageName] = useState('');
  const [newStageAutoAdvance, setNewStageAutoAdvance] = useState(false);

  const toggleExpand = (deptId: string) => {
    setExpandedDepts(prev =>
      prev.includes(deptId)
        ? prev.filter(id => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleAddDepartment = () => {
    if (!newDeptName.trim()) {
      toast.error('Please enter a department name');
      return;
    }
    
    const newDept = {
      id: `dept-${Date.now()}`,
      name: newDeptName,
      description: '',
      order: departments.length + 1,
      stages: [],
    };
    
    setDepartments([...departments, newDept]);
    setNewDeptName('');
    setIsAddDeptOpen(false);
    toast.success(`Department "${newDeptName}" created`);
  };

  const handleAddStage = () => {
    if (!newStageName.trim() || !selectedDeptId) {
      toast.error('Please enter a stage name');
      return;
    }
    
    setDepartments(prev => prev.map(dept => {
      if (dept.id === selectedDeptId) {
        return {
          ...dept,
          stages: [
            ...dept.stages,
            {
              id: `stage-${Date.now()}`,
              departmentId: selectedDeptId,
              name: newStageName,
              order: dept.stages.length + 1,
              autoCreateNextTasks: newStageAutoAdvance,
              outcomeLabel: '',
            }
          ]
        };
      }
      return dept;
    }));
    
    setNewStageName('');
    setNewStageAutoAdvance(false);
    setIsAddStageOpen(false);
    toast.success(`Stage "${newStageName}" added`);
  };

  const handleDeleteDepartment = (deptId: string, deptName: string) => {
    setDepartments(prev => prev.filter(d => d.id !== deptId));
    toast.success(`Department "${deptName}" deleted`);
  };

  return (
    <AppLayout title="Departments" subtitle="Manage departments and workflow stages">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            Configure departments and their stages to define your workflow.
          </p>
          <Dialog open={isAddDeptOpen} onOpenChange={setIsAddDeptOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Department
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Department</DialogTitle>
                <DialogDescription>
                  Create a new department for your workflow.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="deptName">Department Name</Label>
                  <Input
                    id="deptName"
                    placeholder="e.g., Design, Construction"
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDeptOpen(false)}>Cancel</Button>
                <Button onClick={handleAddDepartment}>Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-4">
          {departments.map((dept) => (
            <Card key={dept.id}>
              <Collapsible
                open={expandedDepts.includes(dept.id)}
                onOpenChange={() => toggleExpand(dept.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-3 cursor-pointer">
                        <GripVertical className="h-4 w-4 text-muted-foreground" />
                        {expandedDepts.includes(dept.id) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <CardTitle className="text-lg">{dept.name}</CardTitle>
                        <Badge variant="secondary">{dept.stages.length} stages</Badge>
                      </div>
                    </CollapsibleTrigger>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDeleteDepartment(dept.id, dept.name)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-2 mb-4">
                      {dept.stages.map((stage, index) => (
                        <div
                          key={stage.id}
                          className="flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3"
                        >
                          <div className="flex items-center gap-3">
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium text-muted-foreground">
                              {index + 1}.
                            </span>
                            <span>{stage.name}</span>
                            {stage.autoCreateNextTasks && (
                              <Badge variant="outline" className="text-xs">Auto-advance</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Dialog open={isAddStageOpen && selectedDeptId === dept.id} onOpenChange={(open) => {
                      setIsAddStageOpen(open);
                      if (open) setSelectedDeptId(dept.id);
                    }}>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="gap-2"
                          onClick={() => setSelectedDeptId(dept.id)}
                        >
                          <Plus className="h-4 w-4" />
                          Add Stage
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add Stage to {dept.name}</DialogTitle>
                          <DialogDescription>
                            Create a new stage in this department's workflow.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="stageName">Stage Name</Label>
                            <Input
                              id="stageName"
                              placeholder="e.g., Drafting, Review"
                              value={newStageName}
                              onChange={(e) => setNewStageName(e.target.value)}
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              id="autoAdvance"
                              checked={newStageAutoAdvance}
                              onCheckedChange={setNewStageAutoAdvance}
                            />
                            <Label htmlFor="autoAdvance">Enable auto-advance</Label>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsAddStageOpen(false)}>Cancel</Button>
                          <Button onClick={handleAddStage}>Add Stage</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default Departments;
