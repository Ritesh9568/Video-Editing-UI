// File Path: src/app/core/services/task.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private http = inject(HttpClient);

  getTasks(filters?: any): Observable<any[]> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
          params = params.set(key, filters[key]);
        }
      });
    }
    return this.http.get<any[]>(`${environment.apiUrl}/api/Tasks`, { params });
  }

  getMyTasks(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/api/Tasks`);
  }

  createTask(task: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/Tasks`, task);
  }

  updateStatus(id: number | string, status: string): Observable<any> {
    return this.http.patch<any>(`${environment.apiUrl}/api/Tasks/${id}/status`, { Status: status });
  }

  deleteTask(id: number | string): Observable<any> {
    return this.http.delete<any>(`${environment.apiUrl}/api/Tasks/${id}`);
  }
}