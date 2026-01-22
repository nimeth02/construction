// Core types for ConstructFlow

export type TaskStatus = 'pending' | 'in_progress' | 'done' | 'rework_requested' | 'on_hold';
export type TaskPriority = 'high' | 'medium' | 'low';
export type ProjectStatus = 'ongoing' | 'on_hold' | 'completed' | 'cancelled';
export type NotificationType = 'task_assigned' | 'task_completed' | 'deadline_reminder' | 'rework_request' | 'system';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'coordinator' | 'manager' | 'architect' | 'employee';
  avatar?: string;
  department?: string;
  isActive: boolean;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  order: number;
  stages: Stage[];
}

export interface Stage {
  id: string;
  departmentId: string;
  name: string;
  order: number;
  defaultRole?: string;
  outcomeLabel?: string;
  autoCreateNextTasks: boolean;
}

export interface Project {
  id: string;
  title: string;
  clientName: string;
  clientContact?: string;
  siteAddress?: string;
  status: ProjectStatus;
  startDate: string;
  advancePaid: boolean;
  advanceAmount?: number;
  currentStageId?: string;
  coordinatorId: string;
  coordinator?: User;
  progress: number;
  taskCount: number;
  completedTasks: number;
  upcomingDeadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  stageId: string;
  title: string;
  description?: string;
  assignedUserId?: string;
  assignedUser?: User;
  assignedRole?: string;
  creatorId: string;
  creator?: User;
  status: TaskStatus;
  dueDate?: string;
  priority: TaskPriority;
  attachments: Attachment[];
  outcomeLabel?: string;
  isAutoCreated: boolean;
  prerequisiteTaskIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  url: string;
  size: number;
  contentType: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  payload?: Record<string, unknown>;
  isRead: boolean;
  projectId?: string;
  taskId?: string;
  createdAt: string;
}

export interface ReworkRequest {
  id: string;
  taskId: string;
  requesterId: string;
  fromUserId: string;
  toDepartmentId?: string;
  toUserId?: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// Stats for dashboard
export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingTasks: number;
  overdueTasks: number;
  upcomingDeadlines: number;
}
