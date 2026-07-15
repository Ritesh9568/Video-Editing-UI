// FILE: src/app/core/models/worklog.model.ts
export interface WorkLog {
  id?: string | number;
  taskId?: string | number | null;
  userId?: string | number | null;
  hours?: number;
  date?: string;
  description?: string;
  
  // Aligns precisely with live backend DTOs & DB properties
  StaffId?: number;
  staffId?: number;
  ProjectId?: number | null;
  projectId?: number | null;
  LogDate?: string;
  logDate?: string;
  LogType?: string;
  logType?: string;
  MinutesWorked?: number;
  minutesWorked?: number;
  WorkSummary?: string;
  workSummary?: string;
  DayOfWeek?: string;
  dayOfWeek?: string;
  ExtraNotes?: string;
  extraNotes?: string;
  DeliverableId?: number | null;
  deliverableId?: number | null;
}