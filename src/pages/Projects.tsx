import { useState } from 'react';
import { Filter, Plus } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  SearchInput, 
  FilterTabs, 
  ViewToggle, 
  EmptyState 
} from '@/components/common';
import { mockProjects } from '@/data/mockData';
import type { ProjectStatus } from '@/types';

const Projects = () => {
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('newest');

  const filteredProjects = mockProjects
    .filter(project => {
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
      const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.clientName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'deadline':
          return new Date(a.upcomingDeadline || '9999').getTime() - new Date(b.upcomingDeadline || '9999').getTime();
        case 'progress':
          return b.progress - a.progress;
        default:
          return 0;
      }
    });

  const projectCounts = {
    all: mockProjects.length,
    ongoing: mockProjects.filter(p => p.status === 'ongoing').length,
    on_hold: mockProjects.filter(p => p.status === 'on_hold').length,
    completed: mockProjects.filter(p => p.status === 'completed').length,
  };

  const filterOptions = [
    { value: 'all' as const, label: 'All', count: projectCounts.all },
    { value: 'ongoing' as const, label: 'Ongoing', count: projectCounts.ongoing },
    { value: 'on_hold' as const, label: 'On Hold', count: projectCounts.on_hold },
    { value: 'completed' as const, label: 'Completed', count: projectCounts.completed },
  ];

  return (
    <AppLayout title="Projects" subtitle={`${filteredProjects.length} projects`}>
      <div className="space-y-6">
        {/* Filters and Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <FilterTabs
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as ProjectStatus | 'all')}
            options={filterOptions}
          />

          <div className="flex items-center gap-2">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search projects..."
              className="flex-1 sm:w-64"
            />
            
            <Select value={sortBy} onValueChange={setSortBy}>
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

            <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />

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
          <EmptyState
            title="No projects found"
            description="Try adjusting your search or filter to find what you're looking for"
            action={
              <CreateProjectDialog
                trigger={
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create your first project
                  </Button>
                }
              />
            }
          />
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
