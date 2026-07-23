import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import { AppState } from '../../store/app.state';
import { TeamsActions } from '../../store/teams/teams.actions';
import { selectTeams, selectTeamsLoading } from '../../store/teams/teams.reducer';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { TimeAgoPipe } from '../../shared/utils/date-format';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatTooltipModule,
    PageHeaderComponent,
    EmptyStateComponent,
    TimeAgoPipe,
  ],
  template: `
    <div class="page-shell animate-in">
      <app-page-header
        eyebrow="Collaboration"
        title="Teams"
        subtitle="Create and manage teams to organize your workspace.">
        <button mat-raised-button color="primary" (click)="showCreateForm = !showCreateForm">
          <mat-icon>{{ showCreateForm ? 'close' : 'group_add' }}</mat-icon>
          {{ showCreateForm ? 'Cancel' : 'New Team' }}
        </button>
      </app-page-header>

      <!-- Create Form -->
      <div class="create-panel animate-in" *ngIf="showCreateForm">
        <h3>Create Team</h3>
        <form [formGroup]="form" (ngSubmit)="createTeam()" class="create-form">
          <mat-form-field appearance="outline">
            <mat-label>Team Name</mat-label>
            <input matInput formControlName="name" placeholder="e.g., Frontend Team">
            <mat-error>Team name is required</mat-error>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Description</mat-label>
            <textarea matInput formControlName="description" rows="2" placeholder="What does this team work on?"></textarea>
          </mat-form-field>
          <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || (loading$ | async)">
            <mat-spinner *ngIf="loading$ | async" diameter="18"></mat-spinner>
            <mat-icon *ngIf="!(loading$ | async)">add</mat-icon>
            {{ (loading$ | async) ? 'Creating...' : 'Create Team' }}
          </button>
        </form>
      </div>

      <!-- Teams Grid -->
      <div class="teams-grid" *ngIf="teams$ | async as teams">
        <div *ngIf="(loading$ | async) && teams.length === 0" class="loading-state">
          <mat-spinner diameter="32"></mat-spinner>
          <span>Loading teams...</span>
        </div>

        <app-empty-state
          *ngIf="!((loading$ | async)) && teams.length === 0"
          icon="groups"
          title="No teams yet"
          description="Create your first team to start collaborating with others.">
        </app-empty-state>

        <div class="team-card animate-in" *ngFor="let team of teams; let i = index" [style.animation-delay]="(i * 50) + 'ms'">
          <div class="team-header">
            <div class="team-avatar">
              {{ team.name.charAt(0).toUpperCase() }}
            </div>
            <div class="team-info">
              <h3>{{ team.name }}</h3>
              <span class="team-date">Created {{ team.createdAt | timeAgo }}</span>
            </div>
            <button mat-icon-button [matMenuTriggerFor]="teamMenu" class="more-btn">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #teamMenu="matMenu">
              <button mat-menu-item (click)="editTeam(team)">
                <mat-icon>edit</mat-icon>
                <span>Edit</span>
              </button>
              <button mat-menu-item (click)="deleteTeam(team)" class="delete-action">
                <mat-icon>delete</mat-icon>
                <span>Delete</span>
              </button>
            </mat-menu>
          </div>
          <p class="team-desc">{{ team.description || 'No description provided.' }}</p>
          <div class="team-stats">
            <div class="mini-stat">
              <mat-icon>people</mat-icon>
              <span>{{ team.memberCount || 0 }} members</span>
            </div>
            <div class="mini-stat">
              <mat-icon>folder</mat-icon>
              <span>{{ team.projectCount || 0 }} projects</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-shell { padding: 32px; max-width: 1200px; margin: 0 auto; }

    .create-panel {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 32px;
    }
    :host-context(.dark-theme) .create-panel {
      background: #1e1e2e;
      border-color: #313244;
    }
    .create-panel h3 { margin: 0 0 16px; font-size: 16px; font-weight: 600; }
    .create-form {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 12px;
      align-items: start;
    }
    .create-form button { height: 56px; }

    .teams-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 16px;
    }

    .team-card {
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 24px;
      transition: all 0.2s;
    }
    :host-context(.dark-theme) .team-card {
      background: #1e1e2e;
      border-color: #313244;
    }
    .team-card:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.06);
      transform: translateY(-2px);
    }

    .team-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .team-avatar {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      display: grid;
      place-items: center;
      font-size: 18px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .team-info { flex: 1; min-width: 0; }
    .team-info h3 { margin: 0; font-size: 16px; font-weight: 600; color: #0f172a; }
    :host-context(.dark-theme) .team-info h3 { color: #e2e8f0; }
    .team-date { font-size: 11px; color: #94a3b8; }

    .team-desc {
      font-size: 13px;
      color: #64748b;
      line-height: 1.5;
      margin: 0 0 16px;
    }

    .team-stats {
      display: flex;
      gap: 16px;
      padding-top: 16px;
      border-top: 1px solid #f1f5f9;
    }
    :host-context(.dark-theme) .team-stats { border-top-color: #313244; }
    .mini-stat {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #94a3b8;
    }
    .mini-stat mat-icon { font-size: 16px; width: 16px; height: 16px; }

    .more-btn { margin-left: auto; }

    .loading-state {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      padding: 48px;
      color: #64748b;
    }
  `],
})
export class TeamsComponent implements OnInit {
  private store = inject(Store<AppState>);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);

  teams$ = this.store.select(selectTeams);
  loading$ = this.store.select(selectTeamsLoading);
  showCreateForm = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)],
  });

  ngOnInit() {
    this.store.dispatch(TeamsActions.loadTeams());
  }

  createTeam() {
    if (this.form.invalid) return;
    const { name, description } = this.form.value;
    this.store.dispatch(TeamsActions.createTeam({ name: name!, description: description || undefined }));
    this.form.reset();
    this.showCreateForm = false;
  }

  editTeam(team: any) {
    const newName = prompt('Team name:', team.name);
    if (newName && newName !== team.name) {
      this.store.dispatch(TeamsActions.updateTeam({ id: team.id, name: newName }));
    }
  }

  deleteTeam(team: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Team',
        message: `Are you sure you want to delete "${team.name}"? This action cannot be undone.`,
        confirmText: 'Delete',
        confirmColor: 'warn',
        icon: 'delete',
        variant: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.store.dispatch(TeamsActions.deleteTeam({ id: team.id }));
      }
    });
  }
}
