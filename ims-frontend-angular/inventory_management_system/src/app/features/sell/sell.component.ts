import { Component, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { TransactionService } from '../../core/services/transaction.service';
import { Product, TransactionType, TransactionStatus } from '../../core/models/ims.models';

@Component({
  selector: 'app-sell',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="sell-page-header">
      <button class="btn btn-outline btn-sm back-btn" (click)="goBack()">← Back</button>
      <div>
        <h1>Sell Product</h1>
        <p>Process a new customer sale</p>
      </div>
    </div>

    <div class="card animate-fade-in max-w-600">
      <form [formGroup]="sellForm" (ngSubmit)="onSubmit()" class="sell-form">
        <div class="form-group">
          <label>Select Product</label>
          <select formControlName="productId">
            <option *ngFor="let p of products()" [value]="p.id">
              {{ p.name }} (Stock: {{ p.stockQuantity }}) - {{ p.price }}
            </option>
          </select>
          <div class="stock-hint" *ngIf="selectedProduct()">
            Available Stock: <span [class.low]="selectedProduct()!.stockQuantity < 1">{{ selectedProduct()!.stockQuantity }}</span>
          </div>
        </div>

        <div class="form-group">
          <label>Quantity to Sell</label>
          <input type="number" formControlName="quantity">
        </div>

        <div class="total-display" *ngIf="totalPrice() > 0">
          <span class="label">Total Amount:</span>
          <span class="value">{{ totalPrice() }}</span>
        </div>

        <div class="form-group">
          <label>Notes / Description</label>
          <textarea formControlName="description" rows="3" placeholder="Customer name, reference, etc."></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="sellForm.invalid || loading || isStockInsufficient()">
            {{ loading ? 'Processing...' : 'Complete Sale' }}
          </button>
        </div>
        
        <p class="error-msg" *ngIf="isStockInsufficient()">Insufficient stock available!</p>
      </form>
    </div>
  `,
  styles: [`
    .sell-page-header {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
      margin-bottom: 2rem;
    }
    .sell-page-header h1 { font-size: 1.875rem; color: var(--text-main); margin-bottom: 0.25rem; }
    .sell-page-header p { color: var(--text-muted); }
    .back-btn { align-self: flex-start; }
    .max-w-600 { max-width: 600px; margin: 0 auto; }
    .stock-hint { font-size: 0.8rem; margin-top: 0.25rem; color: var(--text-muted); }
    .stock-hint .low { color: var(--danger); font-weight: 700; }
    .total-display { background: #f8fafc; padding: 1rem; border-radius: 12px; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; border: 1px dashed var(--primary-color); }
    .total-display .label { font-weight: 600; color: var(--text-muted); }
    .total-display .value { font-size: 1.5rem; font-weight: 800; color: var(--primary-color); }
    .form-actions { margin-top: 1rem; }
    .form-actions .btn { width: 100%; }
    .error-msg { color: var(--danger); font-size: 0.875rem; text-align: center; margin-top: 1rem; font-weight: 600; }
  `]
})
export class SellComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private transactionService = inject(TransactionService);
  private location = inject(Location);
  private notificationService = inject(NotificationService);

  products = signal<Product[]>([]);
  loading = false;

  sellForm = this.fb.group({
    productId: [null as any, Validators.required],
    quantity: [null as any, [Validators.required, Validators.min(1)]],
    description: ['']
  });

  selectedProduct = () => {
    const id = this.sellForm.get('productId')?.value;
    return this.products().find(p => p.id == id);
  };

  totalPrice = () => {
    const p = this.selectedProduct();
    const q = this.sellForm.get('quantity')?.value || 0;
    return p ? p.price * q : 0;
  };

  isStockInsufficient = () => {
    const p = this.selectedProduct();
    const q = this.sellForm.get('quantity')?.value || 0;
    return p ? p.stockQuantity < q : false;
  };

  ngOnInit() {
    this.productService.getProducts().subscribe(res => this.products.set(res.data));
  }

  onSubmit() {
    if (this.sellForm.valid && !this.isStockInsufficient()) {
      this.loading = true;
      const formValue = this.sellForm.value;
      const transactionRequest = {
        productId: formValue.productId,
        quantity: formValue.quantity,
        description: formValue.description
      };

      this.transactionService.sell(transactionRequest).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.notificationService.showSuccess('Sale completed successfully!');
            this.sellForm.reset();
            this.loadProducts(); // Refresh stock in list
          } else {
            this.notificationService.showError(res.message || 'Failed to process sale');
          }
        },
        error: (err) => {
          this.loading = false;
          this.notificationService.showError('Error: ' + (err.error?.message || 'Failed to process sale'));
        }
      });
    }
  }

  loadProducts() {
    this.productService.getProducts().subscribe(res => this.products.set(res.data));
  }

  goBack() {
    this.location.back();
  }
}
