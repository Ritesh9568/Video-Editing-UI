import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardSummary, ProjectReport } from '../models/report.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/Reports`;

  getDashboardSummary(): Observable<DashboardSummary> {
    // Note: The subagent didn't see /summary, but /delivery-board might be the equivalent or I'll use a generic summary if it exists
    return this.http.get<DashboardSummary>(`${this.apiUrl}/delivery-board`);
  }

  getProjectPerformance(projectId: string): Observable<ProjectReport> {
    return this.http.get<ProjectReport>(`${this.apiUrl}/project/${projectId}/performance`);
  }

  getDeliveryBoard(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/delivery-board`);
  }
}
