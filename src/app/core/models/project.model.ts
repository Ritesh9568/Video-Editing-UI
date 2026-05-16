export interface Project {
  id: string;
  title: string;
  description: string;
  customerId: string;
  status: string;
  startDate: string;
  endDate: string;
}

export interface Deliverable {
  id: string;
  projectId: string;
  title: string;
  description: string;
  url: string;
}

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assignedToId: string;
  status: string;
  dueDate: string;
}

export interface CreateProjectRequest {
  title: string;
  description: string;
  customerId: string;
  startDate: string;
  endDate: string;
}

export interface UpdateProjectRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  startDate: string;
  endDate: string;
}
