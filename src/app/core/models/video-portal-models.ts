// ============================================================
// FILE: src/app/core/models/video-portal.models.ts
// PURPOSE: All frontend models aligned 1:1 with backend DTOs.
//          Use these types everywhere — services, components, templates.
// ============================================================

// ─── ENUMS ────────────────────────────────────────────────────────────────────

/**
 * Must match backend TaskStatus enum exactly (string values used in API calls).
 * Backend: TaskStatus.cs
 */
export enum TaskStatus {
  Pending    = 'Pending',
  InProgress = 'InProgress',
  Review     = 'Review',
  Approved   = 'Approved',
  Rejected   = 'Rejected',
  Completed  = 'Completed'
}

/**
 * Must match backend UserRole enum exactly.
 */
export enum UserRole {
  Owner   = 'Owner',
  Head    = 'Head',
  Editor  = 'Editor',
  Shooter = 'Shooter'
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// ─── USER ─────────────────────────────────────────────────────────────────────

export interface User {
  userId: number;   // backend: UserId
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

// ─── PROJECT ──────────────────────────────────────────────────────────────────

export interface Project {
  projectId: number;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  ownerId: number;
  ownerName?: string;
}

export interface CreateProjectRequest {
  title: string;
  description: string;
}

// ─── TASK ─────────────────────────────────────────────────────────────────────

export interface Task {
  taskId: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: 'Low' | 'Medium' | 'High';
  dueDate: string | null;
  projectId: number;
  projectTitle?: string;
  assignedToId: number | null;
  assignedToName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  dueDate: string | null;
  projectId: number;
  assignedToId: number | null;
}

export interface UpdateTaskStatusRequest {
  status: TaskStatus;
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

/**
 * Matches backend DashboardDto exactly.
 * Dashboard endpoint returns this directly (NOT wrapped again inside ApiResponse.data.data).
 */
export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  recentTasks: Task[];
  recentProjects: Project[];
}

// ─── NOTIFICATION ─────────────────────────────────────────────────────────────

export interface Notification {
  notificationId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
  userId: number;
}