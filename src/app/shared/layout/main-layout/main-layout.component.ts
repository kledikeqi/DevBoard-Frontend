import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { AppState } from '../../../store/app.state';
import { selectUser, selectIsAuthenticated } from '../../../store/auth/auth.reducer';
import { selectTheme } from '../../../store/ui/ui.reducer';
import { toggleTheme } from '../../../store/ui/ui.actions';
import { AuthActions } from '../../../store/auth/auth.actions';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  exact?: boolean;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    MatDividerModule,
  ],
  template: `
    <mat-sidenav-container class="layout-container" [class.dark-theme]="(theme$ | async) === 'dark'">
      <mat-sidenav
        #sidenav
        [mode]="sidenavMode"
        [opened]="true"
        class="sidenav"
        [class.collapsed]="collapsed"
        [class.dark-theme]="(theme$ | async) === 'dark'">

        <div class="sidenav-header">
          <div class="logo-area" (click)="collapsed = !collapsed">
            <div class="logo-icon">
              <mat-icon>developer_board</mat-icon>
            </div>
            <span class="logo-text" *ngIf="!collapsed">DevBoard</span>
          </div>
        </div>

        <nav class="sidenav-nav">
          <a *ngFor="let item of navItems"
             [routerLink]="item.route"
             routerLinkActive="active"
             [routerLinkActiveOptions]="{ exact: item.exact || false }"
             class="nav-item"
             [matTooltip]="collapsed ? item.label : ''"
             matTooltipPosition="right">
            <mat-icon>{{ item.icon }}</mat-icon>
            <span class="nav-label" *ngIf="!collapsed">{{ item.label }}</span>
          </a>
        </nav>

        <div class="sidenav-footer" *ngIf="!collapsed">
          <mat-divider></mat-divider>
          <div class="user-card">
            <div class="user-avatar">
              {{ userInitials }}
            </div>
            <div class="user-info">
              <span class="user-name">{{ (user$ | async)?.firstName }} {{ (user$ | async)?.lastName }}</span>
              <span class="user-role">Developer</span>
            </div>
          </div>
        </div>
      </mat-sidenav>

      <mat-sidenav-content [class.dark-theme]="(theme$ | async) === 'dark'">
        <mat-toolbar class="topbar" [class.dark-theme]="(theme$ | async) === 'dark'">
          <button mat-icon-button (click)="sidenav.toggle()" class="menu-toggle">
            <mat-icon>menu</mat-icon>
          </button>

          <span class="topbar-spacer"></span>

          <button mat-icon-button
                  [matMenuTriggerFor]="themeMenu"
                  matTooltip="Toggle theme">
            <mat-icon>{{ (theme$ | async) === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>

          <mat-menu #themeMenu="matMenu">
            <button mat-menu-item (click)="onThemeToggle()">
              <mat-icon>{{ (theme$ | async) === 'dark' ? 'light_mode' : 'dark_mode' }}</mat-icon>
              <span>{{ (theme$ | async) === 'dark' ? 'Light Mode' : 'Dark Mode' }}</span>
            </button>
          </mat-menu>

          <button mat-icon-button [matMenuTriggerFor]="userMenu" class="user-menu-btn">
            <div class="topbar-avatar">
              {{ userInitials }}
            </div>
          </button>

          <mat-menu #userMenu="matMenu">
            <div class="menu-header" mat-menu-item disabled>
              <span>{{ (user$ | async)?.email }}</span>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="onLogout()">
              <mat-icon>logout</mat-icon>
              <span>Sign out</span>
            </button>
          </mat-menu>
        </mat-toolbar>

        <main class="content-area" [class.dark-theme]="(theme$ | async) === 'dark'">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    :host { display: block; height: 100vh; }

    .layout-container { height: 100vh; }

    .sidenav {
      width: 260px;
      border-right: 1px solid #e5e7eb;
      background: #ffffff;
      transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
    }
    .sidenav.collapsed { width: 72px; }

    .sidenav.dark-theme {
      background: #1e1e2e;
      border-right-color: #313244;
    }

    .sidenav-header { padding: 16px; }

    .logo-area {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      padding: 8px;
      border-radius: 12px;
      transition: background 0.15s;
    }
    .logo-area:hover { background: #f3f4f6; }
    .sidenav.dark-theme .logo-area:hover { background: #313244; }

    .logo-icon {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .logo-icon mat-icon { color: white; font-size: 22px; }

    .logo-text {
      font-size: 18px;
      font-weight: 700;
      color: #111827;
      letter-spacing: -0.3px;
    }
    .sidenav.dark-theme .logo-text { color: #f1f5f9; }

    .sidenav-nav {
      flex: 1;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      color: #64748b;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.15s;
      position: relative;
    }
    .nav-item:hover {
      background: #f1f5f9;
      color: #1e293b;
    }
    .sidenav.dark-theme .nav-item:hover {
      background: #313244;
      color: #e2e8f0;
    }
    .nav-item.active {
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      box-shadow: 0 2px 8px rgba(99, 102, 241, 0.35);
    }
    .nav-item mat-icon { font-size: 20px; width: 20px; height: 20px; }

    .nav-label { white-space: nowrap; }

    .sidenav-footer { padding: 16px; }
    .sidenav-footer mat-divider { margin-bottom: 16px; }

    .user-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px;
      border-radius: 10px;
    }

    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      display: grid;
      place-items: center;
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .user-info { display: flex; flex-direction: column; min-width: 0; }
    .user-name { font-size: 13px; font-weight: 600; color: #1e293b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { font-size: 11px; color: #94a3b8; }
    .sidenav.dark-theme .user-name { color: #e2e8f0; }

    .topbar {
      background: #ffffff;
      border-bottom: 1px solid #e5e7eb;
      height: 56px;
    }
    .topbar.dark-theme {
      background: #1e1e2e;
      border-bottom-color: #313244;
    }

    .topbar-spacer { flex: 1; }

    .menu-toggle { color: #64748b; }

    .topbar-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 700;
    }
    .user-menu-btn { padding: 4px; }

    .content-area {
      background: #f8fafc;
      min-height: calc(100vh - 56px);
      overflow-y: auto;
    }
    .content-area.dark-theme { background: #11111b; }

    .menu-header { font-size: 12px; color: #94a3b8; }

    @media (max-width: 768px) {
      .sidenav { width: 72px; }
      .sidenav .logo-text,
      .sidenav .nav-label,
      .sidenav-footer { display: none; }
    }
  `]
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  private store = inject(Store<AppState>);
  private auth = inject(AuthService);
  private router = inject(Router);

  user$ = this.store.select(selectUser);
  theme$ = this.store.select(selectTheme);
  collapsed = false;
  sidenavMode: 'side' | 'over' = 'side';
  private sub?: Subscription;

  navItems: NavItem[] = [
    { icon: 'space_dashboard', label: 'Dashboard', route: '/dashboard', exact: true },
    { icon: 'groups', label: 'Teams', route: '/teams' },
    { icon: 'folder_special', label: 'Projects', route: '/projects' },
    { icon: 'view_kanban', label: 'Tasks', route: '/tasks' },
  ];

  get userInitials() {
    const u = this.auth.currentUser();
    if (!u) return '??';
    return `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();
  }

  ngOnInit() {
    if (typeof window !== 'undefined') {
      this.checkScreenSize();
      this.sub = this.theme$.subscribe((theme) => {
        document.body.classList.toggle('dark-theme', theme === 'dark');
      });
    }
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  onThemeToggle() {
    this.store.dispatch(toggleTheme());
  }

  onLogout() {
    this.store.dispatch(AuthActions.logout());
  }

  private checkScreenSize() {
    if (window.innerWidth < 768) {
      this.sidenavMode = 'over';
      this.collapsed = true;
    }
  }
}
