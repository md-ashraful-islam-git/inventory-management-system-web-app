import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { TransactionService } from '../../core/services/transaction.service';
import { DashboardData, Transaction } from '../../core/models/ims.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard-container animate-fade-in">
      <div class="welcome-section">
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening with your inventory today.</p>
      </div>

      <div class="stats-grid" *ngIf="data()">
        <div class="stat-card">
          <div class="stat-icon revenue">💰</div>
          <div class="stat-info">
            <span class="label">Total Revenue</span>
            <span class="value">{{ data()?.totalRevenue }}</span>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon stock">📦</div>
          <div class="stat-info">
            <span class="label">Current Stock</span>
            <span class="value">{{ data()?.currentStock }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon suppliers">🤝</div>
          <div class="stat-info">
            <span class="label">Suppliers</span>
            <span class="value">{{ data()?.suppliersCount }}</span>
          </div>
        </div>

        <div class="stat-card alert">
          <div class="stat-icon low-stock">⚠️</div>
          <div class="stat-info">
            <span class="label">Low Stock Alerts</span>
            <span class="value">{{ data()?.lowStockAlerts }}</span>
          </div>
        </div>
      </div>

      <div class="recent-transactions">
        <div class="section-header">
          <h2>Recent Transactions</h2>
          <a routerLink="/transactions" class="btn btn-outline btn-sm">View All</a>
        </div>

        <div *ngIf="loadingTx()" class="loading-state">Loading transactions...</div>

        <div class="table-container" *ngIf="!loadingTx()">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Status</th>
                <th>Total Price</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let tx of recentTransactions()">
                <td class="font-bold">{{ tx.product?.name }}</td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-info': tx.transactionType === 'PURCHASE',
                    'badge-success': tx.transactionType === 'SALE',
                    'badge-warning': tx.transactionType === 'RETURN_TO_SUPPLIER'
                  }">{{ tx.transactionType }}</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-success': tx.status === 'COMPLETED',
                    'badge-danger': tx.status === 'CANCELLED',
                    'badge-warning': tx.status === 'PENDING' || tx.status === 'PROCESSING'
                  }">{{ tx.status }}</span>
                </td>
                <td class="font-bold">{{ tx.totalPrice }}</td>
                <td>{{ tx.createdAt | date:'short' }}</td>
              </tr>
              <tr *ngIf="recentTransactions().length === 0">
                <td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">
                  No recent transactions found.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { display: flex; flex-direction: column; gap: 2rem; }
    
    .welcome-section h1 { font-size: 2rem; color: var(--text-main); margin-bottom: 0.25rem; }
    .welcome-section p { color: var(--text-muted); }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
    }

    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 1.25rem;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
    }

    .stat-icon {
      width: 54px;
      height: 54px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .stat-icon.revenue { background: #e0e7ff; color: #4338ca; }
    .stat-icon.stock { background: #fef3c7; color: #92400e; }
    .stat-icon.suppliers { background: #dcfce7; color: #15803d; }
    .stat-icon.low-stock { background: #fee2e2; color: #b91c1c; }

    .stat-info { display: flex; flex-direction: column; }
    .stat-info .label { font-size: 0.875rem; color: var(--text-muted); font-weight: 500; }
    .stat-info .value { font-size: 1.5rem; font-weight: 700; color: var(--text-main); }

    .recent-transactions { background: white; padding: 2rem; border-radius: 24px; border: 1px solid var(--border-color); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }

    .loading-state { text-align: center; padding: 2rem; color: var(--text-muted); font-style: italic; }

    .btn-sm { padding: 0.5rem 1rem; font-size: 0.875rem; }
    .font-bold { font-weight: 600; color: var(--text-main); }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private transactionService = inject(TransactionService);

  data = signal<DashboardData | null>(null);
  recentTransactions = signal<Transaction[]>([]);
  loadingTx = signal(true);

  ngOnInit() {
    // Load dashboard stats
    this.dashboardService.getDashboardData().subscribe({
      next: (res) => this.data.set(res.data),
      error: (err) => console.error('Dashboard stats error:', err)
    });

    // Load recent transactions independently — always works even if dashboard API fails
    this.transactionService.getAllTransactions({}).subscribe({
      next: (res) => {
        const raw: any[] = (res.data as any) || [];
        // Sort by createdAt descending (latest first)
        const sorted = [...raw].sort((a, b) => {
          const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return db - da;
        });
        this.recentTransactions.set(sorted.slice(0, 10));
        this.loadingTx.set(false);
      },
      error: (err) => {
        console.error('Transactions fetch error:', err);
        this.loadingTx.set(false);
      }
    });
  }
}
