import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Studio } from '../models/studio.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class StudioService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/api/Studios`;

  getStudios(): Observable<Studio[]> {
    return this.http.get<Studio[]>(this.apiUrl);
  }

  getStudio(id: string): Observable<Studio> {
    return this.http.get<Studio>(`${this.apiUrl}/${id}`);
  }

  createStudio(studio: Partial<Studio>): Observable<Studio> {
    return this.http.post<Studio>(this.apiUrl, studio);
  }

  updateStudio(id: string, studio: Partial<Studio>): Observable<Studio> {
    return this.http.put<Studio>(`${this.apiUrl}/${id}`, studio);
  }

  deleteStudio(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
