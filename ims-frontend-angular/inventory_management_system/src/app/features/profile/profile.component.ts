import { Component, inject } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
      <div class="header-title">
        <div>
          <h1>My Profile</h1>
          <p>View your account information</p>
        </div>
      </div>
    </div>

    <div class="profile-container animate-fade-in">
      <div class="card profile-card">
        <div class="profile-header">
          <div class="avatar-large">{{ authService.currentUser()?.name?.charAt(0) }}</div>
          <div class="header-info">
            <h2>{{ authService.currentUser()?.name }}</h2>
            <span class="badge badge-info">{{ authService.currentUser()?.role }}</span>
          </div>
        </div>

        <div class="profile-details">
          <div class="detail-row">
            <label>Full Name</label>
            <span>{{ authService.currentUser()?.name }}</span>
          </div>
          <div class="detail-row">
            <label>Email Address</label>
            <span>{{ authService.currentUser()?.email }}</span>
          </div>
          <div class="detail-row">
            <label>Phone Number</label>
            <span>{{ authService.currentUser()?.phoneNumber }}</span>
          </div>
          <div class="detail-row">
            <label>Account Role</label>
            <span>{{ authService.currentUser()?.role }}</span>
          </div>
          <div class="detail-row">
            <label>User ID</label>
            <span>#{{ authService.currentUser()?.id }}</span>
          </div>
          <div class="detail-row">
            <label>Account Created</label>
            <span>{{ (authService.currentUser()?.createdAt | date:'mediumDate') || 'N/A' }}</span>
          </div>
        </div>

        <div class="profile-actions">
          <button class="btn btn-primary" (click)="authService.logout()">Logout</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .page-header h1 { font-size: 1.875rem; color: var(--text-main); }
    .profile-card { padding: 3rem; }
    
    .profile-header { display: flex; align-items: center; gap: 2rem; margin-bottom: 3rem; }
    .avatar-large { width: 100px; height: 100px; background: linear-gradient(135deg, var(--primary-color), var(--accent-color)); color: white; border-radius: 30px; display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: 800; box-shadow: 0 10px 25px rgba(99, 102, 241, 0.4); }
    .header-info h2 { font-size: 2rem; margin-bottom: 0.5rem; }

    .profile-details { display: flex; flex-direction: column; gap: 1.5rem; margin-bottom: 3rem; }
    .detail-row { display: flex; justify-content: space-between; padding-bottom: 1rem; border-bottom: 1px solid var(--border-color); }
    .detail-row label { color: var(--text-muted); font-weight: 600; margin: 0; }
    .detail-row span { font-weight: 700; color: var(--text-main); }

    .profile-actions { display: flex; gap: 1rem; }
    .profile-actions .btn { flex: 1; }
  `]
})
export class ProfileComponent {
  authService = inject(AuthService);
  private location = inject(Location);

  goBack() {
    this.location.back();
  }
}
