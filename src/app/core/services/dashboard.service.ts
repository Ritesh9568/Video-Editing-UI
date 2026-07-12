// ============================================================
// FILE: src/app/core/services/dashboard.service.ts
// PURPOSE: Fetch dashboard stats. The interceptor already unwraps
//          ApiResponse<DashboardStats>, so we type the return as
//          Observable<DashboardStats> directly — no manual .pipe(map(r => r.data)).
// ============================================================

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardStats } from '../models/video-portal-models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly base = `${environment.apiUrl}/api/dashboard`;

  constructor(private http: HttpClient) {}

  getStats(): Observable<DashboardStats> {
    // Backend: GET /api/dashboard → ApiResponse<DashboardStats>
    // Interceptor unwraps → component receives DashboardStats directly
    return this.http.get<DashboardStats>(this.base);
  }
}