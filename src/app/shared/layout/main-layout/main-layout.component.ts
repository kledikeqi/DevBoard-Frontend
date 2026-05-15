import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <mat-toolbar color="primary">DevBoard</mat-toolbar>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard"><mat-icon>dashboard</mat-icon> Dashboard</a>
          <a mat-list-item routerLink="/teams"><mat-icon>groups</mat-icon> Teams</a>
          <a mat-list-item routerLink="/projects"><mat-icon>folder</mat-icon> Projects</a>
          <a mat-list-item routerLink="/tasks"><mat-icon>task</mat-icon> Tasks</a>
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content>
        <mat-toolbar color="primary">
          <span>{{ auth.currentUser()?.firstName || 'User' }}</span>
          <span class="spacer"></span>
          <button mat-icon-button (click)="auth.logout()"><mat-icon>logout</mat-icon></button>
        </mat-toolbar>
        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100vh; }
    .sidenav { width: 240px; }
    .spacer { flex: 1 1 auto; }
    .content { padding: 24px; background: #f5f5f5; min-height: calc(100vh - 64px); }
  `]
})
export class MainLayoutComponent {
  auth = inject(AuthService);
}