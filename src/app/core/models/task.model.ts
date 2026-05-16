export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assignedToId: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  dueDate: string;
  rejectionReason?: string;
  revisionNotes?: string;
}

export interface CreateTaskRequest {
  projectId: string;
  title: string;
  description: string;
  assignedToId: string;
  dueDate: string;
}

export interface UpdateTaskStatusRequest {
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  rejectionReason?: string;
  revisionNotes?: string;
}
