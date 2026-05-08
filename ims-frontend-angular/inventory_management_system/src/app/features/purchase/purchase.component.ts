import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { SupplierService } from '../../core/services/supplier.service';
import { TransactionService } from '../../core/services/transaction.service';
import { Product, Supplier, TransactionType, TransactionStatus } from '../../core/models/ims.models';

@Component({
  selector: 'app-purchase',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
      <div class="header-title">
        <div>
          <h1>Receive Inventory</h1>
          <p>Add new stock to your warehouse</p>
        </div>
      </div>
    </div>

    <div class="card animate-fade-in max-w-800">
      <form [formGroup]="purchaseForm" (ngSubmit)="onSubmit()" class="purchase-form">
        <div class="form-grid">
          <div class="form-group">
            <label>Select Product</label>
            <select formControlName="productId">
              <option *ngFor="let p of products()" [value]="p.id">{{ p.name }} (SKU: {{ p.sku }})</option>
            </select>
          </div>

          <div class="form-group">
            <label>Select Supplier</label>
            <select formControlName="supplierId">
              <option *ngFor="let s of suppliers()" [value]="s.id">{{ s.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Quantity to Receive</label>
            <input type="number" formControlName="quantity">
          </div>

          <div class="form-group">
            <label>Purchase Price (per unit)</label>
            <input type="number" formControlName="purchasePrice">
          </div>

          <div class="form-group">
            <label>Selling Price (per unit)</label>
            <input type="number" formControlName="salePrice">
          </div>

          <div class="form-group">
            <label>Profit Margin (%)</label>
            <input type="text" [value]="profitMarginVal()" readonly class="readonly-input">
          </div>

          <div class="form-group full">
            <label>Description / Notes</label>
            <textarea formControlName="description" rows="3" placeholder="e.g. Monthly restock from main supplier"></textarea>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="purchaseForm.invalid || loading">
            {{ loading ? 'Processing...' : 'Complete Purchase' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .max-w-800 { max-width: 800px; margin: 0 auto; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .full { grid-column: span 2; }
    .readonly-input { background: #f1f5f9; cursor: not-allowed; font-weight: 700; color: var(--primary-color); }
    .form-actions { margin-top: 2rem; display: flex; justify-content: flex-end; }
  `]
})
export class PurchaseComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private supplierService = inject(SupplierService);
  private transactionService = inject(TransactionService);
  private location = inject(Location);
  private notificationService = inject(NotificationService);

  products = signal<Product[]>([]);
  suppliers = signal<Supplier[]>([]);
  loading = false;

  purchaseForm = this.fb.group({
    productId: [null as any, Validators.required],
    supplierId: [null as any, Validators.required],
    quantity: [null as any, [Validators.required, Validators.min(1)]],
    purchasePrice: [0, [Validators.required, Validators.min(0)]],
    salePrice: [0, [Validators.required, Validators.min(0)]],
    description: ['']
  });

  profitMarginVal = signal<string>('0%');

  ngOnInit() {
    this.productService.getProducts().subscribe(res => this.products.set(res.data));
    this.supplierService.getSuppliers().subscribe(res => this.suppliers.set(res.data));

    this.purchaseForm.valueChanges.subscribe(val => {
      const buy = val.purchasePrice || 0;
      const sell = val.salePrice || 0;
      if (buy <= 0) {
        this.profitMarginVal.set('0%');
      } else {
        const margin = ((sell - buy) / buy) * 100;
        this.profitMarginVal.set(margin.toFixed(2) + '%');
      }
    });
  }

  onSubmit() {
    if (this.purchaseForm.valid) {
      this.loading = true;
      const formValue = this.purchaseForm.value;
      const transactionRequest = {
        productId: formValue.productId,
        supplierId: formValue.supplierId,
        quantity: formValue.quantity,
        purchasePrice: formValue.purchasePrice,
        newSellingPrice: formValue.salePrice,
        description: formValue.description
      };

      this.transactionService.purchase(transactionRequest).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.success) {
            this.notificationService.showSuccess('Inventory received successfully!');
            this.purchaseForm.reset({ purchasePrice: 0, salePrice: 0 });
          } else {
            this.notificationService.showError(res.message || 'Failed to process purchase');
          }
        },
        error: (err) => {
          this.loading = false;
          this.notificationService.showError('Error: ' + (err.error?.message || 'Failed to process purchase'));
        }
      });
    }
  }

  goBack() {
    this.location.back();
  }
}
