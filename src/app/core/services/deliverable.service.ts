import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Deliverable } from '../models/project.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DeliverableService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/Deliverables`;

  getDeliverablesByProject(projectId: string): Observable<Deliverable[]> {
    return this.http.get<Deliverable[]>(`${this.apiUrl}/by-project/${projectId}`);
  }

  getDeliverablesByStatus(status: string): Observable<Deliverable[]> {
    return this.http.get<Deliverable[]>(`${this.apiUrl}/by-status/${status}`);
  }

  getPendingDelivery(): Observable<Deliverable[]> {
    return this.http.get<Deliverable[]>(`${this.apiUrl}/pending-delivery`);
  }

  getDeliverable(id: string): Observable<Deliverable> {
    return this.http.get<Deliverable>(`${this.apiUrl}/${id}`);
  }

  createDeliverable(deliverable: Partial<Deliverable>): Observable<Deliverable> {
    return this.http.post<Deliverable>(this.apiUrl, deliverable);
  }

  updateStatus(id: string, status: string): Observable<Deliverable> {
    return this.http.patch<Deliverable>(`${this.apiUrl}/${id}/status`, { status });
  }

  deleteDeliverable(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getStatusSummary(projectId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${projectId}/status-summary`);
  }
}
