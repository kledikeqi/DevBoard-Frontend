export type TaskStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Task {
  id: string;
  projectId: string;
  createdById: string;
  assignedToId?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  storyPoints?: number;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  projectName?: string; // Added for dashboard display
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  assignedToId?: string;
  dueDate?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: Priority;
  assignedToId?: string;
  dueDate?: string;
  storyPoints?: number;
}

export interface MoveTaskRequest {
  newStatus: TaskStatus;
  newPosition?: number;
}