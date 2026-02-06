/**
 * Authentication Service
 *
 * Handles login, logout, session validation, and token management.
 * Currently uses mock data; swap in apiClient calls when backend is ready.
 */

import { apiClient } from '@/config/api';
import type { AuthUser } from '@/types/auth';

// ── API Endpoints ──────────────────────────────────────────────────
const ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  REFRESH: '/auth/refresh',
} as const;

// ── Types ──────────────────────────────────────────────────────────
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  user: AuthUser;
  token: string;
  refreshToken?: string;
}

// ── Service Functions ──────────────────────────────────────────────

/**
 * Authenticate user with email and password.
 *
 * Backend-ready:
 *   return apiClient.post<LoginResponse>(ENDPOINTS.LOGIN, credentials).then(r => r.data);
 */
export async function login(credentials: LoginRequest): Promise<LoginResponse | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.post<LoginResponse>(ENDPOINTS.LOGIN, credentials);
  // return data;

  console.log('[AuthService] login called – using mock implementation');
  return null; // Handled by AuthContext mock for now
}

/**
 * Invalidate user session on backend.
 */
export async function logout(): Promise<void> {
  // TODO: Replace with real API call
  // await apiClient.post(ENDPOINTS.LOGOUT);

  console.log('[AuthService] logout called – using mock implementation');
}

/**
 * Fetch the currently authenticated user profile.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.get<AuthUser>(ENDPOINTS.ME);
  // return data;

  console.log('[AuthService] getCurrentUser called – using mock implementation');
  return null;
}

/**
 * Refresh the authentication token.
 */
export async function refreshToken(): Promise<string | null> {
  // TODO: Replace with real API call
  // const { data } = await apiClient.post<{ token: string }>(ENDPOINTS.REFRESH);
  // return data.token;

  console.log('[AuthService] refreshToken called – using mock implementation');
  return null;
}
