/**
 * User Service
 *
 * Handles all user-related API operations.
 * Currently returns mock data; swap in apiClient calls when backend is ready.
 */

import { apiClient } from '@/config/api';
import { mockUsers } from '@/data/mockData';
import type { User } from '@/types';

// ── API Endpoints ──────────────────────────────────────────────────
const ENDPOINTS = {
  LIST: '/users',
  DETAIL: (id: string) => `/users/${id}`,
  CREATE: '/users',
  UPDATE: (id: string) => `/users/${id}`,
  DELETE: (id: string) => `/users/${id}`,
  BY_DEPARTMENT: (deptId: string) => `/departments/${deptId}/users`,
} as const;

// ── Types ──────────────────────────────────────────────────────────
export interface CreateUserPayload {
  name: string;
  email: string;
  role: User['role'];
  department?: string;
}

export interface UpdateUserPayload extends Partial<CreateUserPayload> {
  isActive?: boolean;
}

// ── Service Functions ──────────────────────────────────────────────

/**
 * Fetch all users.
 */
export async function getUsers(): Promise<User[]> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<User[]>(ENDPOINTS.LIST);
  // return data;

  return mockUsers;
}

/**
 * Fetch a single user by ID.
 */
export async function getUserById(id: string): Promise<User | undefined> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<User>(ENDPOINTS.DETAIL(id));
  // return data;

  return mockUsers.find((u) => u.id === id);
}

/**
 * Create a new user.
 */
export async function createUser(payload: CreateUserPayload): Promise<User> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.post<User>(ENDPOINTS.CREATE, payload);
  // return data;

  const newUser: User = {
    id: `user-${Date.now()}`,
    name: payload.name,
    email: payload.email,
    role: payload.role,
    department: payload.department,
    isActive: true,
  };
  return newUser;
}

/**
 * Update a user.
 */
export async function updateUser(id: string, payload: UpdateUserPayload): Promise<User | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.put<User>(ENDPOINTS.UPDATE(id), payload);
  // return data;

  const user = mockUsers.find((u) => u.id === id);
  if (!user) return null;
  return { ...user, ...payload };
}

/**
 * Delete a user.
 */
export async function deleteUser(id: string): Promise<boolean> {
  // TODO: Replace with real API call
  // await apiClient.delete(ENDPOINTS.DELETE(id));
  // return true;

  return mockUsers.some((u) => u.id === id);
}

/**
 * Fetch users by department.
 */
export async function getUsersByDepartment(departmentId: string): Promise<User[]> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<User[]>(ENDPOINTS.BY_DEPARTMENT(departmentId));
  // return data;

  return mockUsers.filter((u) => u.department === departmentId);
}
