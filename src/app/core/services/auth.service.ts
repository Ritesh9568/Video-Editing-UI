import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { LoginRequest, AuthResponse, User } from '../models/user.model';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/api/Auth`;

  private initialToken = localStorage.getItem('vp_token');
  token = signal<string | null>(
    this.initialToken && this.initialToken !== 'null' && this.initialToken !== 'undefined' 
    ? this.initialToken 
    : null
  );
  
  role = computed(() => this.decodeRole(this.token()));
  user = computed(() => this.decodeUser(this.token()));
  
  isLoggedIn = computed(() => {
    const token = this.token();
    if (!token) return false;
    return !this.isExpired(token);
  });

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => {
        localStorage.setItem('vp_token', response.token);
        this.token.set(response.token);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('vp_token');
    this.token.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.token();
  }

  private decodeRole(token: string | null): string {
    if (!token) return '';
    try {
      const decoded: any = jwtDecode(token);
      // Check common role claim names
      const role = decoded?.role || 
                   decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 
                   '';
      return typeof role === 'string' ? role.toLowerCase() : '';
    } catch {
      return '';
    }
  }

  private decodeUser(token: string | null): User | null {
    if (!token) return null;
    try {
      const decoded: any = jwtDecode(token);
      return {
        id: decoded?.sub || 
            decoded?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || 
            '',
        name: decoded?.name || 
              decoded?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || 
              '',
        email: decoded?.email || 
               decoded?.['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || 
               '',
        role: this.decodeRole(token)
      };
    } catch {
      return null;
    }
  }

  private isExpired(token: string): boolean {
    try {
      const decoded: any = jwtDecode(token);
      if (!decoded.exp) return false;
      return (decoded.exp * 1000) < Date.now();
    } catch {
      return true;
    }
  }
}
