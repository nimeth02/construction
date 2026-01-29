import type { User, Department, Project, Task, Notification, DashboardStats } from '@/types';

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Alex Morgan',
    email: 'alex@constructflow.com',
    role: 'coordinator',
    avatar: '',
    department: 'Management',
    isActive: true,
  },
  {
    id: 'user-2',
    name: 'Sarah Chen',
    email: 'sarah@constructflow.com',
    role: 'architect',
    avatar: '',
    department: 'Design',
    isActive: true,
  },
  {
    id: 'user-3',
    name: 'Mike Johnson',
    email: 'mike@constructflow.com',
    role: 'employee',
    avatar: '',
    department: 'Design',
    isActive: true,
  },
  {
    id: 'user-4',
    name: 'Emily Davis',
    email: 'emily@constructflow.com',
    role: 'employee',
    avatar: '',
    department: 'Construction',
    isActive: true,
  },
  {
    id: 'user-5',
    name: 'James Wilson',
    email: 'james@constructflow.com',
    role: 'manager',
    avatar: '',
    department: 'Construction',
    isActive: true,
  },
];

// Mock Departments with Stages
export const mockDepartments: Department[] = [
  {
    id: 'dept-1',
    name: 'Design',
    description: 'Architectural design and planning',
    order: 1,
    stages: [
      { id: 'stage-1', departmentId: 'dept-1', name: 'Drafting', order: 1, defaultRole: 'Draftsman', outcomeLabel: 'Draft', autoCreateNextTasks: true },
      { id: 'stage-2', departmentId: 'dept-1', name: 'Review', order: 2, defaultRole: 'Architect', outcomeLabel: 'Reviewed Design', autoCreateNextTasks: true },
      { id: 'stage-3', departmentId: 'dept-1', name: '3D Modeling', order: 3, defaultRole: '3D Designer', outcomeLabel: '3D Model', autoCreateNextTasks: false },
    ],
  },
  {
    id: 'dept-2',
    name: 'Construction',
    description: 'On-site construction and supervision',
    order: 2,
    stages: [
      { id: 'stage-4', departmentId: 'dept-2', name: 'Site Preparation', order: 1, defaultRole: 'Site Manager', outcomeLabel: 'Site Ready', autoCreateNextTasks: true },
      { id: 'stage-5', departmentId: 'dept-2', name: 'Foundation', order: 2, defaultRole: 'Engineer', outcomeLabel: 'Foundation Complete', autoCreateNextTasks: true },
      { id: 'stage-6', departmentId: 'dept-2', name: 'Structure', order: 3, defaultRole: 'Foreman', outcomeLabel: 'Structure Complete', autoCreateNextTasks: false },
    ],
  },
];

// Mock Projects
export const mockProjects: Project[] = [
  {
    id: 'proj-1',
    title: 'Park Pavilion',
    clientName: 'City Council',
    clientContact: 'John Smith',
    siteAddress: '123 Central Park, Downtown',
    status: 'ongoing',
    startDate: '2024-01-15',
    advancePaid: true,
    advanceAmount: 50000,
    currentStageId: 'stage-2',
    coordinatorId: 'user-1',
    coordinator: mockUsers[0],
    progress: 45,
    taskCount: 12,
    completedTasks: 5,
    upcomingDeadline: '2024-02-01',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-25',
  },
  {
    id: 'proj-2',
    title: 'Riverside Office Complex',
    clientName: 'TechCorp Inc.',
    clientContact: 'Amanda Lee',
    siteAddress: '456 River Road, Business District',
    status: 'ongoing',
    startDate: '2024-01-20',
    advancePaid: true,
    advanceAmount: 150000,
    currentStageId: 'stage-1',
    coordinatorId: 'user-1',
    coordinator: mockUsers[0],
    progress: 20,
    taskCount: 18,
    completedTasks: 3,
    upcomingDeadline: '2024-01-28',
    createdAt: '2024-01-18',
    updatedAt: '2024-01-26',
  },
  {
    id: 'proj-3',
    title: 'Sunset Villa',
    clientName: 'Private Client',
    clientContact: 'Robert Brown',
    siteAddress: '789 Hilltop Drive',
    status: 'on_hold',
    startDate: '2024-01-05',
    advancePaid: false,
    currentStageId: 'stage-1',
    coordinatorId: 'user-1',
    coordinator: mockUsers[0],
    progress: 10,
    taskCount: 8,
    completedTasks: 1,
    createdAt: '2024-01-03',
    updatedAt: '2024-01-20',
  },
  {
    id: 'proj-4',
    title: 'Community Center Renovation',
    clientName: 'Local Government',
    clientContact: 'Maria Garcia',
    siteAddress: '321 Main Street',
    status: 'completed',
    startDate: '2023-11-01',
    advancePaid: true,
    advanceAmount: 75000,
    currentStageId: 'stage-6',
    coordinatorId: 'user-1',
    coordinator: mockUsers[0],
    progress: 100,
    taskCount: 24,
    completedTasks: 24,
    createdAt: '2023-10-28',
    updatedAt: '2024-01-15',
  },
];

// Mock Tasks - using recent dates for proper filtering
const today = new Date();
const formatDate = (daysAgo: number) => {
  const date = new Date(today);
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

export const mockTasks: Task[] = [
  {
    id: 'task-1',
    projectId: 'proj-1',
    stageId: 'stage-1',
    title: 'Initial Floor Plan Draft',
    description: 'Create the initial floor plan based on client requirements',
    assignedUserId: 'user-3',
    assignedUser: mockUsers[2],
    creatorId: 'user-1',
    creator: mockUsers[0],
    status: 'done',
    dueDate: formatDate(-2), // 2 days from now
    priority: 'high',
    attachments: [],
    outcomeLabel: 'Floor Plan v1',
    isAutoCreated: false,
    prerequisiteTaskIds: [],
    createdAt: formatDate(5), // 5 days ago
    updatedAt: formatDate(2),
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    stageId: 'stage-2',
    title: 'Design Review',
    description: 'Review the floor plan and provide feedback',
    assignedUserId: 'user-2',
    assignedUser: mockUsers[1],
    creatorId: 'user-1',
    creator: mockUsers[0],
    status: 'in_progress',
    dueDate: formatDate(-5), // 5 days from now
    priority: 'high',
    attachments: [],
    isAutoCreated: true,
    prerequisiteTaskIds: ['task-1'],
    createdAt: formatDate(3), // 3 days ago
    updatedAt: formatDate(1),
  },
  {
    id: 'task-3',
    projectId: 'proj-1',
    stageId: 'stage-2',
    title: 'Structural Analysis',
    description: 'Perform structural analysis on the design',
    assignedUserId: 'user-2',
    assignedUser: mockUsers[1],
    creatorId: 'user-1',
    creator: mockUsers[0],
    status: 'pending',
    dueDate: formatDate(-10), // 10 days from now
    priority: 'medium',
    attachments: [],
    isAutoCreated: false,
    prerequisiteTaskIds: ['task-1'],
    createdAt: formatDate(3), // 3 days ago
    updatedAt: formatDate(3),
  },
  {
    id: 'task-4',
    projectId: 'proj-2',
    stageId: 'stage-1',
    title: 'Site Survey Documentation',
    description: 'Complete site survey and document findings',
    assignedUserId: 'user-4',
    assignedUser: mockUsers[3],
    creatorId: 'user-1',
    creator: mockUsers[0],
    status: 'in_progress',
    dueDate: formatDate(0), // today (overdue)
    priority: 'high',
    attachments: [],
    isAutoCreated: false,
    prerequisiteTaskIds: [],
    createdAt: formatDate(6), // 6 days ago
    updatedAt: formatDate(1),
  },
  {
    id: 'task-5',
    projectId: 'proj-2',
    stageId: 'stage-1',
    title: 'Preliminary Sketches',
    description: 'Create preliminary architectural sketches',
    assignedUserId: 'user-3',
    assignedUser: mockUsers[2],
    creatorId: 'user-1',
    creator: mockUsers[0],
    status: 'pending',
    dueDate: formatDate(-7), // 7 days from now
    priority: 'medium',
    attachments: [],
    isAutoCreated: false,
    prerequisiteTaskIds: ['task-4'],
    createdAt: formatDate(4), // 4 days ago
    updatedAt: formatDate(4),
  },
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    type: 'deadline_reminder',
    title: 'Deadline Approaching',
    message: 'Site Survey Documentation is due in 2 hours',
    projectId: 'proj-2',
    taskId: 'task-4',
    isRead: false,
    createdAt: '2024-01-28T10:00:00Z',
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    type: 'task_completed',
    title: 'Task Completed',
    message: 'Mike Johnson completed "Initial Floor Plan Draft"',
    projectId: 'proj-1',
    taskId: 'task-1',
    isRead: false,
    createdAt: '2024-01-27T14:30:00Z',
  },
  {
    id: 'notif-3',
    userId: 'user-1',
    type: 'rework_request',
    title: 'Rework Requested',
    message: 'Sarah Chen requested rework for "Design Review"',
    projectId: 'proj-1',
    taskId: 'task-2',
    isRead: true,
    createdAt: '2024-01-26T09:15:00Z',
  },
  {
    id: 'notif-4',
    userId: 'user-1',
    type: 'system',
    title: 'New Project Created',
    message: 'Riverside Office Complex has been created',
    projectId: 'proj-2',
    isRead: true,
    createdAt: '2024-01-20T08:00:00Z',
  },
];

// Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalProjects: 4,
  activeProjects: 2,
  completedProjects: 1,
  pendingTasks: 3,
  overdueTasks: 0,
  upcomingDeadlines: 2,
};

// Current logged in user (for demo)
export const currentUser = mockUsers[0];
