import { Component, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TransactionService } from '../../core/services/transaction.service';
import { Transaction } from '../../core/models/ims.models';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <div style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
        <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
        <div class="header-actions">
          <input type="text" placeholder="Search by ID or Product..." class="search-input" (input)="onSearch($event)">
        </div>
      </div>
      <div class="header-title">
        <div>
          <h1>Transactions</h1>
          <p>View and manage all system transactions</p>
        </div>
      </div>
    </div>

    <div class="card animate-fade-in">
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let tx of transactions()" (click)="viewDetails(tx.id!)" class="clickable">
              <td>#{{ tx.id }}</td>
              <td class="font-bold">{{ tx.product?.name }}</td>
              <td>{{ tx.totalProducts }} items</td>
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
              <td>{{ tx.createdAt | date:'medium' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="pagination">
        <button class="btn btn-outline btn-sm" [disabled]="page === 0" (click)="changePage(-1)">Previous</button>
        <span class="page-info">Page {{ page + 1 }} of {{ maxPage }}</span>
        <button class="btn btn-outline btn-sm" [disabled]="page >= maxPage - 1" (click)="changePage(1)">Next</button>
      </div>
    </div>
  `,
  styles: [`
    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .page-header h1 { font-size: 1.875rem; color: var(--text-main); }
    .page-header p { color: var(--text-muted); }

    .search-input { width: 300px; }

    .clickable { cursor: pointer; transition: var(--transition); }
    .clickable:hover { background-color: #f8fafc; }

    .pagination { display: flex; align-items: center; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
    .page-info { font-size: 0.875rem; font-weight: 600; color: var(--text-muted); }

    .btn-icon { background: none; border: none; font-size: 1.25rem; cursor: pointer; }
  `]
})
export class TransactionsComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private router = inject(Router);
  private location = inject(Location);

  allTransactions = signal<Transaction[]>([]);
  transactions = signal<Transaction[]>([]);
  page = 0;
  size = 10;
  search = '';
  maxPage = 1;

  ngOnInit() {
    this.loadTransactions();
  }

  loadTransactions() {
    this.transactionService.getAllTransactions({}).subscribe({
      next: (res) => {
        this.allTransactions.set(res.data || []);
        this.applyFilterAndPagination();
      },
      error: (err) => console.error(err)
    });
  }

  applyFilterAndPagination() {
    let filtered = this.allTransactions();
    if (this.search) {
      const term = this.search.toLowerCase();
      filtered = filtered.filter(tx => 
        tx.id?.toString().includes(term) ||
        tx.product?.name?.toLowerCase().includes(term) ||
        tx.transactionType?.toLowerCase().includes(term) ||
        tx.status?.toLowerCase().includes(term)
      );
    }
    
    this.maxPage = Math.max(1, Math.ceil(filtered.length / this.size));
    if (this.page >= this.maxPage) {
      this.page = Math.max(0, this.maxPage - 1);
    }
    
    const start = this.page * this.size;
    this.transactions.set(filtered.slice(start, start + this.size));
  }

  onSearch(event: any) {
    this.search = event.target.value;
    this.page = 0;
    this.applyFilterAndPagination();
  }

  changePage(delta: number) {
    this.page += delta;
    this.applyFilterAndPagination();
  }

  viewDetails(id: number) {
    this.router.navigate(['/transactions', id]);
  }

  goBack() {
    this.location.back();
  }
}
