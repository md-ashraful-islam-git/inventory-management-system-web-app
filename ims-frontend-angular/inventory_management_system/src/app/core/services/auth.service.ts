import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { ApiResponse, User } from '../models/ims.models';
import { tap, map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;

  currentUser = signal<User | null>(this.getUserFromStorage());
  token = signal<string | null>(localStorage.getItem('token'));

  login(credentials: any): Observable<ApiResponse<any>> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res,
        token: res.token
      })),
      tap(response => {
        if (response.token) {
          this.handleAuth(response);
        }
      })
    );
  }

  register(userData: any): Observable<ApiResponse<any>> {
    return this.http.post<any>(`${this.apiUrl}/register`, userData).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res,
        token: res.token
      })),
      tap(response => {
        if (response.token) {
          this.handleAuth(response);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.token.set(null);
    this.router.navigate(['/login']);
  }

  private handleAuth(response: ApiResponse<any>) {
    if (response.token) {
      localStorage.setItem('token', response.token);
      this.token.set(response.token);
    }
    if (response.data && response.data.user) {
      const user = response.data.user;
      if (user.created_at && !user.createdAt) {
        user.createdAt = user.created_at;
      }
      localStorage.setItem('user', JSON.stringify(user));
      this.currentUser.set(user);
    }
  }

  private getUserFromStorage(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn(): boolean {
    return !!this.token();
  }
}
