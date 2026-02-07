import { useState } from 'react';
import { Plus, Edit, Trash2, GripVertical, ChevronDown, ChevronRight } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { PageHeader } from '@/components/common';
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
  
  // Edit state
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editDeptName, setEditDeptName] = useState('');
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [editStageName, setEditStageName] = useState('');

  const toggleExpand = (deptId: string) => {
    setExpandedDepts(prev =>
      prev.includes(deptId)
        ? prev.filter(id => id !== deptId)
        : [...prev, deptId]
    );
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    if (type === 'department') {
      const newDepartments = Array.from(departments);
      const [removed] = newDepartments.splice(source.index, 1);
      newDepartments.splice(destination.index, 0, removed);
      const reordered = newDepartments.map((dept, index) => ({ ...dept, order: index + 1 }));
      setDepartments(reordered);
      toast.success('Department order updated');
      return;
    }

    if (type === 'stage') {
      const deptId = source.droppableId.replace('stages-', '');
      setDepartments(prev => prev.map(dept => {
        if (dept.id !== deptId) return dept;
        const newStages = Array.from(dept.stages);
        const [removed] = newStages.splice(source.index, 1);
        newStages.splice(destination.index, 0, removed);
        const reorderedStages = newStages.map((stage, index) => ({ ...stage, order: index + 1 }));
        return { ...dept, stages: reorderedStages };
      }));
      toast.success('Stage order updated');
    }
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

  const handleEditDepartment = (deptId: string, currentName: string) => {
    setEditingDeptId(deptId);
    setEditDeptName(currentName);
  };

  const handleSaveDepartmentEdit = () => {
    if (!editDeptName.trim()) {
      toast.error('Department name cannot be empty');
      return;
    }
    setDepartments(prev => prev.map(d => d.id === editingDeptId ? { ...d, name: editDeptName } : d));
    toast.success(`Department renamed to "${editDeptName}"`);
    setEditingDeptId(null);
    setEditDeptName('');
  };

  const handleEditStage = (stageId: string, currentName: string) => {
    setEditingStageId(stageId);
    setEditStageName(currentName);
  };

  const handleSaveStageEdit = (deptId: string) => {
    if (!editStageName.trim()) {
      toast.error('Stage name cannot be empty');
      return;
    }
    setDepartments(prev => prev.map(dept => {
      if (dept.id !== deptId) return dept;
      return {
        ...dept,
        stages: dept.stages.map(s => s.id === editingStageId ? { ...s, name: editStageName } : s),
      };
    }));
    toast.success(`Stage renamed to "${editStageName}"`);
    setEditingStageId(null);
    setEditStageName('');
  };

  const handleDeleteStage = (deptId: string, stageId: string, stageName: string) => {
    setDepartments(prev => prev.map(dept => {
      if (dept.id !== deptId) return dept;
      return { ...dept, stages: dept.stages.filter(s => s.id !== stageId) };
    }));
    toast.success(`Stage "${stageName}" deleted`);
  };

  return (
    <AppLayout title="Departments" subtitle="Manage departments and workflow stages">
      <div className="space-y-6">
        <PageHeader
          description="Configure departments and their stages to define your workflow. Drag to reorder."
          actions={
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
                  <DialogDescription>Create a new department for your workflow.</DialogDescription>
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
          }
        />

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="departments" type="department">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                {departments.map((dept, deptIndex) => (
                  <Draggable key={dept.id} draggableId={dept.id} index={deptIndex}>
                    {(provided, snapshot) => (
                      <Card
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`transition-shadow ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary/20' : ''}`}
                      >
                        <Collapsible
                          open={expandedDepts.includes(dept.id)}
                          onOpenChange={() => toggleExpand(dept.id)}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div
                                  {...provided.dragHandleProps}
                                  className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded transition-colors"
                                >
                                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <CollapsibleTrigger asChild>
                                  <button className="flex items-center gap-2 hover:text-primary transition-colors">
                                    {expandedDepts.includes(dept.id) ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                    {editingDeptId === dept.id ? (
                                      <Input
                                        value={editDeptName}
                                        onChange={(e) => setEditDeptName(e.target.value)}
                                        onBlur={handleSaveDepartmentEdit}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSaveDepartmentEdit()}
                                        onClick={(e) => e.stopPropagation()}
                                        className="h-7 w-48 text-lg font-semibold"
                                        autoFocus
                                      />
                                    ) : (
                                      <CardTitle className="text-lg">{dept.name}</CardTitle>
                                    )}
                                  </button>
                                </CollapsibleTrigger>
                                <Badge variant="secondary">{dept.stages.length} stages</Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="icon"
                                  onClick={() => handleEditDepartment(dept.id, dept.name)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <ConfirmDialog
                                  trigger={
                                    <Button variant="ghost" size="icon">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  }
                                  title="Delete Department"
                                  description={`Are you sure you want to delete "${dept.name}"? All stages within this department will also be removed.`}
                                  confirmText="Delete"
                                  variant="destructive"
                                  onConfirm={() => handleDeleteDepartment(dept.id, dept.name)}
                                />
                              </div>
                            </div>
                          </CardHeader>
                          <CollapsibleContent>
                            <CardContent className="pt-0">
                              <Droppable droppableId={`stages-${dept.id}`} type="stage">
                                {(stageProvided) => (
                                  <div
                                    {...stageProvided.droppableProps}
                                    ref={stageProvided.innerRef}
                                    className="space-y-2 mb-4 min-h-[20px]"
                                  >
                                    {dept.stages.map((stage, stageIndex) => (
                                      <Draggable key={stage.id} draggableId={stage.id} index={stageIndex}>
                                        {(stageProvided, stageSnapshot) => (
                                          <div
                                            ref={stageProvided.innerRef}
                                            {...stageProvided.draggableProps}
                                            className={`flex items-center justify-between rounded-lg border border-border bg-muted/30 p-3 transition-all ${
                                              stageSnapshot.isDragging ? 'shadow-md ring-2 ring-primary/20 bg-muted/50' : ''
                                            }`}
                                          >
                                            <div className="flex items-center gap-3">
                                              <div
                                                {...stageProvided.dragHandleProps}
                                                className="cursor-grab active:cursor-grabbing p-1 hover:bg-background rounded transition-colors"
                                              >
                                                <GripVertical className="h-4 w-4 text-muted-foreground" />
                                              </div>
                                              <span className="text-sm font-medium text-muted-foreground">
                                                {stageIndex + 1}.
                                              </span>
                                              {editingStageId === stage.id ? (
                                                <Input
                                                  value={editStageName}
                                                  onChange={(e) => setEditStageName(e.target.value)}
                                                  onBlur={() => handleSaveStageEdit(dept.id)}
                                                  onKeyDown={(e) => e.key === 'Enter' && handleSaveStageEdit(dept.id)}
                                                  className="h-7 w-40"
                                                  autoFocus
                                                />
                                              ) : (
                                                <span>{stage.name}</span>
                                              )}
                                              {stage.autoCreateNextTasks && (
                                                <Badge variant="outline" className="text-xs">Auto-advance</Badge>
                                              )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="h-8 w-8"
                                                onClick={() => handleEditStage(stage.id, stage.name)}
                                              >
                                                <Edit className="h-3 w-3" />
                                              </Button>
                                              <ConfirmDialog
                                                trigger={
                                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <Trash2 className="h-3 w-3" />
                                                  </Button>
                                                }
                                                title="Delete Stage"
                                                description={`Are you sure you want to delete stage "${stage.name}"?`}
                                                confirmText="Delete"
                                                variant="destructive"
                                                onConfirm={() => handleDeleteStage(dept.id, stage.id, stage.name)}
                                              />
                                            </div>
                                          </div>
                                        )}
                                      </Draggable>
                                    ))}
                                    {stageProvided.placeholder}
                                  </div>
                                )}
                              </Droppable>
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
                                    <DialogDescription>Create a new stage in this department's workflow.</DialogDescription>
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
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </AppLayout>
  );
};

export default Departments;
