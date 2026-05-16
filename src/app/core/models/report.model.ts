export interface DashboardSummary {
  totalProjects: number;
  activeTasks: number;
  pendingDeliverables: number;
  revenue: number;
  recentProjects: any[];
  upcomingDeadlines: any[];
}

export interface ProjectReport {
  projectId: string;
  projectName: string;
  completionPercentage: number;
  timeSpent: number;
  costs: number;
}
