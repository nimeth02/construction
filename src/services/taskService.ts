/**
 * Task Service
 *
 * Handles all task-related API operations.
 * Currently returns mock data; swap in apiClient calls when backend is ready.
 */

import { apiClient } from '@/config/api';
import { mockTasks } from '@/data/mockData';
import type { Task, TaskStatus, TaskPriority } from '@/types';

// ── API Endpoints ──────────────────────────────────────────────────
const ENDPOINTS = {
  LIST: '/tasks',
  BY_PROJECT: (projectId: string) => `/projects/${projectId}/tasks`,
  DETAIL: (id: string) => `/tasks/${id}`,
  CREATE: '/tasks',
  UPDATE: (id: string) => `/tasks/${id}`,
  DELETE: (id: string) => `/tasks/${id}`,
  ASSIGN: (id: string) => `/tasks/${id}/assign`,
  UPDATE_STATUS: (id: string) => `/tasks/${id}/status`,
} as const;

// ── Types ──────────────────────────────────────────────────────────
export interface CreateTaskPayload {
  projectId: string;
  stageId: string;
  title: string;
  description?: string;
  assignedUserId?: string;
  assignedRole?: string;
  dueDate?: string;
  priority: TaskPriority;
  prerequisiteTaskIds?: string[];
}

export interface UpdateTaskPayload extends Partial<CreateTaskPayload> {
  status?: TaskStatus;
}

// ── Service Functions ──────────────────────────────────────────────

/**
 * Fetch all tasks.
 */
export async function getTasks(): Promise<Task[]> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<Task[]>(ENDPOINTS.LIST);
  // return data;

  return mockTasks;
}

/**
 * Fetch tasks for a specific project.
 */
export async function getTasksByProject(projectId: string): Promise<Task[]> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<Task[]>(ENDPOINTS.BY_PROJECT(projectId));
  // return data;

  return mockTasks.filter((t) => t.projectId === projectId);
}

/**
 * Fetch a single task by ID.
 */
export async function getTaskById(id: string): Promise<Task | undefined> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<Task>(ENDPOINTS.DETAIL(id));
  // return data;

  return mockTasks.find((t) => t.id === id);
}

/**
 * Create a new task.
 */
export async function createTask(payload: CreateTaskPayload): Promise<Task> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.post<Task>(ENDPOINTS.CREATE, payload);
  // return data;

  const newTask: Task = {
    id: `task-${Date.now()}`,
    projectId: payload.projectId,
    stageId: payload.stageId,
    title: payload.title,
    description: payload.description,
    assignedUserId: payload.assignedUserId,
    assignedRole: payload.assignedRole,
    creatorId: 'current-user',
    status: 'pending',
    dueDate: payload.dueDate,
    priority: payload.priority,
    attachments: [],
    isAutoCreated: false,
    prerequisiteTaskIds: payload.prerequisiteTaskIds || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return newTask;
}

/**
 * Update a task.
 */
export async function updateTask(id: string, payload: UpdateTaskPayload): Promise<Task | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.put<Task>(ENDPOINTS.UPDATE(id), payload);
  // return data;

  const task = mockTasks.find((t) => t.id === id);
  if (!task) return null;
  return { ...task, ...payload, updatedAt: new Date().toISOString() };
}

/**
 * Delete a task.
 */
export async function deleteTask(id: string): Promise<boolean> {
  // TODO: Replace with real API call
  // await apiClient.delete(ENDPOINTS.DELETE(id));
  // return true;

  return mockTasks.some((t) => t.id === id);
}

/**
 * Update task status.
 */
export async function updateTaskStatus(id: string, status: TaskStatus): Promise<Task | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.patch<Task>(ENDPOINTS.UPDATE_STATUS(id), { status });
  // return data;

  const task = mockTasks.find((t) => t.id === id);
  if (!task) return null;
  return { ...task, status, updatedAt: new Date().toISOString() };
}

/**
 * Assign a task to a user.
 */
export async function assignTask(id: string, userId: string): Promise<Task | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.patch<Task>(ENDPOINTS.ASSIGN(id), { userId });
  // return data;

  const task = mockTasks.find((t) => t.id === id);
  if (!task) return null;
  return { ...task, assignedUserId: userId, updatedAt: new Date().toISOString() };
}
