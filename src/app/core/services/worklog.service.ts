// FILE: src/app/core/services/worklog.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WorkLog } from '../models/worklog.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WorkLogService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/WorkLogs`;

  getWorkLogs(taskId?: string): Observable<WorkLog[]> {
    const url = taskId ? `${this.apiUrl}/task/${taskId}` : this.apiUrl;
    return this.http.get<WorkLog[]>(url);
  }

  getByStaffAsync(staffId: number): Observable<WorkLog[]> {
    return this.http.get<WorkLog[]>(`${this.apiUrl}/by-staff/${staffId}`);
  }

  addWorkLog(log: Partial<WorkLog>): Observable<WorkLog> {
    return this.http.post<WorkLog>(this.apiUrl, log);
  }

  deleteWorkLog(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}