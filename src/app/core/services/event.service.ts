import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectEvent } from '../models/event.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/Events`;

  getEvents(): Observable<ProjectEvent[]> {
    return this.http.get<ProjectEvent[]>(this.apiUrl);
  }

  getEvent(id: string): Observable<ProjectEvent> {
    return this.http.get<ProjectEvent>(`${this.apiUrl}/${id}`);
  }

  createEvent(event: Partial<ProjectEvent>): Observable<ProjectEvent> {
    return this.http.post<ProjectEvent>(this.apiUrl, event);
  }

  updateEvent(id: string, event: Partial<ProjectEvent>): Observable<ProjectEvent> {
    return this.http.put<ProjectEvent>(`${this.apiUrl}/${id}`, event);
  }

  deleteEvent(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
