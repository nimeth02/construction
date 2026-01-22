import { useState } from 'react';
import { Search, Filter, LayoutGrid, List, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { mockProjects } from '@/data/mockData';
import type { ProjectStatus } from '@/types';

const Projects = () => {
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredProjects = mockProjects.filter(project => {
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const projectCounts = {
    all: mockProjects.length,
    ongoing: mockProjects.filter(p => p.status === 'ongoing').length,
    on_hold: mockProjects.filter(p => p.status === 'on_hold').length,
    completed: mockProjects.filter(p => p.status === 'completed').length,
  };

  return (
    <AppLayout title="Projects" subtitle={`${filteredProjects.length} projects`}>
      <div className="space-y-6">
        {/* Filters and Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as ProjectStatus | 'all')}>
            <TabsList>
              <TabsTrigger value="all">All ({projectCounts.all})</TabsTrigger>
              <TabsTrigger value="ongoing">Ongoing ({projectCounts.ongoing})</TabsTrigger>
              <TabsTrigger value="on_hold">On Hold ({projectCounts.on_hold})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({projectCounts.completed})</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            
            <Select defaultValue="newest">
              <SelectTrigger className="w-32">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="deadline">Deadline</SelectItem>
                <SelectItem value="progress">Progress</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex rounded-lg border border-input">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                className="rounded-r-none"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="rounded-l-none"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            <CreateProjectDialog 
              trigger={
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  New Project
                </Button>
              }
            />
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16">
            <p className="text-lg font-medium text-foreground">No projects found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try adjusting your search or filter to find what you're looking for
            </p>
            <CreateProjectDialog
              trigger={
                <Button className="mt-4 gap-2">
                  <Plus className="h-4 w-4" />
                  Create your first project
                </Button>
              }
            />
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' 
            : 'space-y-3'
          }>
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Projects;
