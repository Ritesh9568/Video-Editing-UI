// FILE: src/app/core/services/auth.service.ts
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

  role = signal<string>('');
  user = signal<UserPayload | null>(null);

  constructor() {
    this.restoreSession();
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/Auth/login`, credentials).pipe(
      tap(response => {
        const token = response?.Token || response?.token;
        if (token) {
          localStorage.setItem(this.TOKEN_KEY, token);
          this.decodeAndSetUser(token);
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
    const token = this.getToken();
    if (!token) return false;

    try {
      const decoded: any = jwtDecode(token);
      // JWT 'exp' is in seconds, Date.now() is in milliseconds
      if (decoded && decoded.exp && decoded.exp * 1000 < Date.now()) {
        return false; // Token is expired
      }
      return true;
    } catch {
      return false; // Token is invalid/malformed
    }
  }

  private restoreSession(): void {
    const token = this.getToken();
    if (token) {
      try {
        this.decodeAndSetUser(token);
      } catch {
        // Automatically clears storage and routes to /login if token validation throws
        this.logout();
      }
    }
  }

  private decodeAndSetUser(token: string): void {
    const decoded: any = jwtDecode(token);

    if (decoded && decoded.exp && decoded.exp * 1000 < Date.now()) {
      throw new Error('Token is expired');
    }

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
