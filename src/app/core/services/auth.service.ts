// File Path: src/app/core/services/auth.service.ts
import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environments/environment';

export interface UserPayload {
  id: string;
  name: string;
  email: string;
  role: string;
  companyId: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly TOKEN_KEY = 'video_portal_token';

  // Signals exposed to Components
  role = signal<string>('');
  user = signal<UserPayload | null>(null);

  constructor() {
    this.restoreSession();
  }

  // ── Added getToken() helper method to resolve guard and interceptor compiles ──
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/Auth/login`, credentials).pipe(
      tap(response => {
        if (response && response.Token) {
          localStorage.setItem(this.TOKEN_KEY, response.Token);
          this.decodeAndSetUser(response.Token);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.role.set('');
    this.user.set(null);
    window.location.href = '/login';
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  private restoreSession(): void {
    const token = this.getToken();
    if (token) {
      try {
        this.decodeAndSetUser(token);
      } catch {
        this.logout();
      }
    }
  }

  private decodeAndSetUser(token: string): void {
    const decoded: any = jwtDecode(token);
    
    // Map standard token claim URIs corresponding to backend JWT Service
    const payload: UserPayload = {
      id: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || '',
      name: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || '',
      email: decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || '',
      role: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || '',
      companyId: decoded['CompanyId'] || ''
    };

    this.user.set(payload);
    this.role.set(payload.role);
  }
}