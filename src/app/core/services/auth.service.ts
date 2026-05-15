import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { AuthRequest, RegisterRequest, AuthResponse, User } from '../models/auth.model';
import { BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);
  private tokenKey = 'devboard_token';
  private userKey = 'devboard_user';

  currentUser = signal<User | null>(this.loadUser());
  isAuthenticated = new BehaviorSubject<boolean>(!!this.getToken());

  login(credentials: AuthRequest) {
    return this.api.post<AuthResponse>('/auth/login', credentials).pipe(
      tap((res: AuthResponse) => this.saveSession(res))
    );
  }

  register(data: RegisterRequest) {
    return this.api.post<AuthResponse>('/auth/register', data).pipe(
      tap((res: AuthResponse) => this.saveSession(res))
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
    this.isAuthenticated.next(false);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  public saveToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  public saveSession(response: AuthResponse) {
    localStorage.setItem(this.tokenKey, response.token);
    localStorage.setItem(this.userKey, JSON.stringify(response.user));
    this.currentUser.set(response.user);
    this.isAuthenticated.next(true);
  }

  private loadUser(): User | null {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }
}
