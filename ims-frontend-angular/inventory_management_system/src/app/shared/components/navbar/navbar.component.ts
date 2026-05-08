import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  template: `
    <header class="navbar">
      <div class="search-bar">
        <input type="text" placeholder="Search products, transactions...">
      </div>
      
      <div class="user-profile">
        <div class="user-info">
          <span class="user-name">{{ authService.currentUser()?.name }}</span>
          <span class="user-role">{{ authService.currentUser()?.role }}</span>
        </div>
        <div class="user-avatar">
          {{ authService.currentUser()?.name?.charAt(0) }}
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      height: 70px;
      background: white;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 90;
    }

    .search-bar {
      width: 400px;
    }

    .search-bar input {
      background: var(--bg-color);
      border: 1px solid transparent;
      padding: 0.6rem 1.25rem;
    }

    .search-bar input:focus {
      background: white;
      border-color: var(--primary-color);
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .user-name {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--text-main);
    }

    .user-role {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: capitalize;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
      color: white;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
}
