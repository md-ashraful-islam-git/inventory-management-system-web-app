import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionService } from '../../core/services/transaction.service';
import { Transaction, TransactionStatus } from '../../core/models/ims.models';

@Component({
  selector: 'app-transaction-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
      <div class="header-title">
        <div>
          <h1>Transaction Details #{{ transaction()?.id }}</h1>
          <p>View complete information about this transaction</p>
        </div>
      </div>
    </div>

    <div class="details-grid animate-fade-in" *ngIf="transaction()">
      <!-- Transaction Info -->
      <section class="card detail-section">
        <h3>Transaction Information</h3>
        <div class="info-grid">
          <div class="info-item"><label>Type</label><span>{{ transaction()?.transactionType }}</span></div>
          <div class="info-item"><label>Status</label>
            <span class="badge" [ngClass]="{
              'badge-success': transaction()?.status === 'COMPLETED',
              'badge-danger': transaction()?.status === 'CANCELLED',
              'badge-warning': transaction()?.status === 'PENDING'
            }">{{ transaction()?.status }}</span>
          </div>
          <div class="info-item"><label>Total Price</label><span class="font-bold">{{ transaction()?.totalPrice }}</span></div>
          <div class="info-item"><label>Total Items</label><span>{{ transaction()?.totalProducts }}</span></div>
          <div class="info-item full"><label>Description</label><span>{{ transaction()?.description }}</span></div>
        </div>
      </section>

      <!-- Product Info -->
      <section class="card detail-section">
        <h3>Product Information</h3>
        <div class="info-grid">
          <div class="info-item"><label>Name</label><span class="font-bold">{{ transaction()?.product?.name }}</span></div>
          <div class="info-item"><label>SKU</label><span>{{ transaction()?.product?.sku }}</span></div>
        </div>
      </section>

      <!-- User Info -->
      <section class="card detail-section">
        <h3>User Information</h3>
        <div class="info-grid">
          <div class="info-item"><label>Name</label><span>{{ transaction()?.user?.name }}</span></div>
          <div class="info-item"><label>Email</label><span>{{ transaction()?.user?.email }}</span></div>
        </div>
      </section>

      <!-- Status Update -->
      <section class="card detail-section status-update">
        <h3>Update Status</h3>
        <div class="update-controls">
          <select #statusSelect [value]="transaction()?.status">
            <option value="PENDING">PENDING</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
          <button class="btn btn-primary" (click)="updateStatus(statusSelect.value)">Update Status</button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .detail-section h3 { margin-bottom: 1.5rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-color); color: var(--primary-color); }
    
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .info-item { display: flex; flex-direction: column; gap: 0.25rem; }
    .info-item.full { grid-column: span 2; }
    .info-item label { color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; margin: 0; }
    .info-item span { font-weight: 500; }

    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .page-header h1 { font-size: 1.875rem; color: var(--text-main); }

    .status-update { grid-column: span 2; }
    .update-controls { display: flex; gap: 1rem; align-items: center; max-width: 400px; }
    .font-bold { font-weight: 700; color: var(--text-main); }
  `]
})
export class TransactionDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private transactionService = inject(TransactionService);
  private notificationService = inject(NotificationService);

  transaction = signal<Transaction | null>(null);

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.transactionService.getTransactionById(id).subscribe(res => this.transaction.set(res.data));
  }

  updateStatus(status: string) {
    const id = this.transaction()?.id;
    if (id) {
      this.transactionService.updateTransactionStatus(id, status as TransactionStatus).subscribe({
        next: (res) => {
          if (res.data) {
            this.transaction.set(res.data);
          } else {
            this.transaction.update(t => t ? { ...t, status: status as TransactionStatus } : null);
          }
          this.notificationService.showSuccess('Status updated successfully!');
        },
        error: (err) => this.notificationService.showError('Failed to update status')
      });
    }
  }

  goBack() {
    this.router.navigate(['/transactions']);
  }
}
