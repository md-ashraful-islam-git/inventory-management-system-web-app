import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="logo">
        <span class="logo-icon">IMS</span>
        <span class="logo-text">Inventory</span>
      </div>
      
      <nav class="nav-links">
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
          <i class="icon-dashboard"></i> Dashboard
        </a>
        <a routerLink="/transactions" routerLinkActive="active" class="nav-item">
          <i class="icon-transactions"></i> Transactions
        </a>
        <a routerLink="/categories" routerLinkActive="active" class="nav-item">
          <i class="icon-categories"></i> Categories
        </a>
        <a routerLink="/products" routerLinkActive="active" class="nav-item">
          <i class="icon-products"></i> Products
        </a>
        <a routerLink="/suppliers" routerLinkActive="active" class="nav-item">
          <i class="icon-suppliers"></i> Suppliers
        </a>
        <div class="nav-divider">OPERATIONS</div>
        <a routerLink="/purchase" routerLinkActive="active" class="nav-item">
          <i class="icon-purchase"></i> Purchase
        </a>
        <a routerLink="/sell" routerLinkActive="active" class="nav-item">
          <i class="icon-sell"></i> Sell
        </a>
        <div class="nav-divider">ACCOUNT</div>
        <a routerLink="/profile" routerLinkActive="active" class="nav-item">
          <i class="icon-profile"></i> Profile
        </a>
      </nav>
      
      <div class="sidebar-footer">
        <button (click)="authService.logout()" class="nav-item logout-btn">
          <i class="icon-logout"></i> Logout
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background: white;
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 100;
    }

    .logo {
      padding: 2rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .logo-icon {
      background: var(--primary-color);
      color: white;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.875rem;
    }

    .logo-text {
      font-family: 'Outfit', sans-serif;
      font-weight: 700;
      font-size: 1.25rem;
      color: var(--text-main);
    }

    .nav-links {
      padding: 0 1rem;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      overflow-y: auto;
    }

    /* Scrollbar styling for nav-links */
    .nav-links::-webkit-scrollbar {
      width: 4px;
    }
    .nav-links::-webkit-scrollbar-thumb {
      background-color: var(--border-color);
      border-radius: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 0.75rem 1rem;
      border-radius: 8px;
      text-decoration: none;
      color: var(--text-muted);
      font-weight: 500;
      transition: var(--transition);
      border: none;
      background: transparent;
      width: 100%;
      text-align: left;
      cursor: pointer;
      font-size: 0.95rem;
    }

    .nav-item:hover {
      background: var(--bg-color);
      color: var(--primary-color);
    }

    .nav-item.active {
      background: rgba(99, 102, 241, 0.1);
      color: var(--primary-color);
    }

    .nav-divider {
      margin: 1.5rem 1rem 0.5rem;
      font-size: 0.7rem;
      font-weight: 700;
      color: #94a3b8;
      letter-spacing: 0.05em;
    }

    .sidebar-footer {
      padding: 1rem;
      border-top: 1px solid var(--border-color);
    }

    .logout-btn {
      color: var(--danger);
      justify-content: center;
      font-weight: 600;
    }

    .logout-btn:hover {
      background: #fef2f2;
      color: var(--danger);
    }
  `]
})
export class SidebarComponent {
  authService = inject(AuthService);
}
