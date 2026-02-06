/**
 * Project Service
 *
 * Handles all project-related API operations.
 * Currently returns mock data; swap in apiClient calls when backend is ready.
 */

import { apiClient } from '@/config/api';
import { mockProjects } from '@/data/mockData';
import type { Project, ProjectStatus } from '@/types';

// ── API Endpoints ──────────────────────────────────────────────────
const ENDPOINTS = {
  LIST: '/projects',
  DETAIL: (id: string) => `/projects/${id}`,
  CREATE: '/projects',
  UPDATE: (id: string) => `/projects/${id}`,
  DELETE: (id: string) => `/projects/${id}`,
} as const;

// ── Types ──────────────────────────────────────────────────────────
export interface CreateProjectPayload {
  title: string;
  clientName: string;
  clientContact?: string;
  clientEmail?: string;
  siteAddress?: string;
  startDate: string;
  dueDate?: string;
  projectCoordinatorId: string;
  templateId?: string;
  advancePaid: boolean;
  advanceAmount?: number;
}

export interface UpdateProjectPayload extends Partial<CreateProjectPayload> {
  status?: ProjectStatus;
}

// ── Service Functions ──────────────────────────────────────────────

/**
 * Fetch all projects.
 *
 * Backend-ready:
 *   return apiClient.get<Project[]>(ENDPOINTS.LIST).then(r => r.data);
 */
export async function getProjects(): Promise<Project[]> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<Project[]>(ENDPOINTS.LIST);
  // return data;

  return mockProjects;
}

/**
 * Fetch a single project by ID.
 */
export async function getProjectById(id: string): Promise<Project | undefined> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<Project>(ENDPOINTS.DETAIL(id));
  // return data;

  return mockProjects.find((p) => p.id === id);
}

/**
 * Create a new project.
 */
export async function createProject(payload: CreateProjectPayload): Promise<Project> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.post<Project>(ENDPOINTS.CREATE, payload);
  // return data;

  const newProject: Project = {
    id: `proj-${Date.now()}`,
    title: payload.title,
    clientName: payload.clientName,
    clientContact: payload.clientContact,
    siteAddress: payload.siteAddress,
    status: 'ongoing',
    startDate: payload.startDate,
    advancePaid: payload.advancePaid,
    advanceAmount: payload.advanceAmount,
    coordinatorId: payload.projectCoordinatorId,
    progress: 0,
    taskCount: 0,
    completedTasks: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return newProject;
}

/**
 * Update an existing project.
 */
export async function updateProject(id: string, payload: UpdateProjectPayload): Promise<Project | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.put<Project>(ENDPOINTS.UPDATE(id), payload);
  // return data;

  const project = mockProjects.find((p) => p.id === id);
  if (!project) return null;
  return { ...project, ...payload, updatedAt: new Date().toISOString() };
}

/**
 * Delete a project.
 */
export async function deleteProject(id: string): Promise<boolean> {
  // TODO: Replace with real API call
  // await apiClient.delete(ENDPOINTS.DELETE(id));
  // return true;

  return mockProjects.some((p) => p.id === id);
}
