import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  DollarSign, 
  User, 
  MoreVertical,
  Upload,
  FileText,
  Plus
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/common/StatusBadge';
import { StageColumn } from '@/components/tasks/StageColumn';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { mockProjects, mockTasks, mockDepartments } from '@/data/mockData';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('tasks');
  
  const project = mockProjects.find(p => p.id === id);
  
  if (!project) {
    return (
      <AppLayout title="Project Not Found">
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-lg font-medium">Project not found</p>
          <Button asChild className="mt-4">
            <Link to="/projects">Back to Projects</Link>
          </Button>
        </div>
      </AppLayout>
    );
  }

  const projectTasks = mockTasks.filter(t => t.projectId === id);
  
  const allStages = mockDepartments.flatMap(d => 
    d.stages.map(s => ({ ...s, departmentName: d.name }))
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleUploadFiles = () => {
    toast.info('File upload dialog coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleAddTask = () => {
    toast.info('Add task dialog coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleEditProject = () => {
    toast.info('Edit project dialog coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleManageTeam = () => {
    toast.info('Team management coming soon', {
      description: 'Feature ready for backend integration',
    });
  };

  const handleViewTimeline = () => {
    setActiveTab('timeline');
  };

  const handleArchiveProject = () => {
    toast.success(`Project "${project.title}" archived`, {
      description: 'The project has been moved to archives.',
    });
    navigate('/projects');
  };

  const handleStageAddTask = (stageName: string) => {
    toast.info(`Add task to "${stageName}" coming soon`, {
      description: 'Feature ready for backend integration',
    });
  };

  const handleTaskClick = (taskTitle: string) => {
    toast.info(`Task details for "${taskTitle}" coming soon`, {
      description: 'Feature ready for backend integration',
    });
  };

  return (
    <AppLayout title={project.title} subtitle={`Client: ${project.clientName}`}>
      <div className="space-y-6">
        {/* Back Button & Actions */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" asChild className="gap-2">
            <Link to="/projects">
              <ArrowLeft className="h-4 w-4" />
              Back to Projects
            </Link>
          </Button>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={handleUploadFiles}>
              <Upload className="h-4 w-4" />
              Upload Files
            </Button>
            <Button className="gap-2" onClick={handleAddTask}>
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleEditProject}>Edit Project</DropdownMenuItem>
                <DropdownMenuItem onClick={handleManageTeam}>Manage Team</DropdownMenuItem>
                <DropdownMenuItem onClick={handleViewTimeline}>View Timeline</DropdownMenuItem>
                <DropdownMenuSeparator />
                <ConfirmDialog
                  trigger={
                    <DropdownMenuItem
                      className="text-destructive"
                      onSelect={(e) => e.preventDefault()}
                    >
                      Archive Project
                    </DropdownMenuItem>
                  }
                  title="Archive Project"
                  description={`Are you sure you want to archive "${project.title}"? You can restore it later from the archives.`}
                  confirmText="Archive"
                  variant="destructive"
                  onConfirm={handleArchiveProject}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Project Overview Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-3">
                  <StatusBadge status={project.status} />
                  {project.advancePaid ? (
                    <span className="flex items-center gap-1 text-sm text-success">
                      <DollarSign className="h-4 w-4" />
                      Payment Received
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm text-destructive">
                      <DollarSign className="h-4 w-4" />
                      Payment Pending
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {project.siteAddress && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-xs text-muted-foreground">Site Address</p>
                        <p className="text-sm font-medium">{project.siteAddress}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Start Date</p>
                      <p className="text-sm font-medium">{formatDate(project.startDate)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Contact</p>
                      <p className="text-sm font-medium">{project.clientContact || 'N/A'}</p>
                    </div>
                  </div>
                  {project.coordinator && (
                    <div className="flex items-start gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={project.coordinator.avatar} />
                        <AvatarFallback className="text-xs">
                          {project.coordinator.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-xs text-muted-foreground">Coordinator</p>
                        <p className="text-sm font-medium">{project.coordinator.name}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="w-full lg:w-48 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-semibold">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-3" />
                <p className="text-xs text-muted-foreground text-right">
                  {project.completedTasks}/{project.taskCount} tasks
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="tasks">Tasks Board</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="files">Files & Documents</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="mt-4">
            <div className="relative isolate overflow-x-auto overflow-y-hidden -mx-4 lg:-mx-6 px-4 lg:px-6 pb-4">
              <div className="flex gap-4 w-max">
                {allStages.map((stage) => {
                  const stageTasks = projectTasks.filter(t => t.stageId === stage.id);
                  return (
                    <StageColumn
                      key={stage.id}
                      stage={stage}
                      tasks={stageTasks}
                      onAddTask={() => handleStageAddTask(stage.name)}
                      onTaskClick={(task) => handleTaskClick(task.title)}
                    />
                  );
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="mt-4">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Timeline View</p>
                <p className="text-sm text-muted-foreground">
                  Gantt chart and project timeline coming soon
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="files" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Documents</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">No files uploaded yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload design files, contracts, and other documents
                </p>
                <Button className="gap-2" onClick={handleUploadFiles}>
                  <Upload className="h-4 w-4" />
                  Upload Files
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <p className="text-lg font-medium">Activity Feed</p>
                <p className="text-sm text-muted-foreground">
                  View all project activity and updates here
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default ProjectDetail;
