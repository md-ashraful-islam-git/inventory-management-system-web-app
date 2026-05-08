import { Component, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { NotificationService } from '../../core/services/notification.service';
import { Product, Category } from '../../core/models/ims.models';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <div style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
        <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
        <div class="header-actions">
          <button class="btn btn-primary" (click)="toggleForm()">
            {{ showForm ? 'Cancel' : '+ Add Product' }}
          </button>
        </div>
      </div>
      <div class="header-title">
        <div>
          <h1>Products</h1>
          <p>Manage your inventory stock</p>
        </div>
      </div>
    </div>

    <!-- Form -->
    <div class="card animate-fade-in mb-2" *ngIf="showForm">
      <h3>{{ editingId ? 'Edit Product' : 'Add New Product' }}</h3>
      <form [formGroup]="productForm" (ngSubmit)="onSubmit()" class="product-form">
        <div class="form-grid">
          <div class="form-group">
            <label>Product Name</label>
            <input type="text" formControlName="name">
          </div>
          <div class="form-group">
            <label>SKU</label>
            <input type="text" formControlName="sku">
          </div>
          <div class="form-group">
            <label>Category</label>
            <select formControlName="categoryId">
              <option *ngFor="let cat of categories()" [value]="cat.id">{{ cat.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Expiry Date</label>
            <input type="date" formControlName="expiryDate">
          </div>
          <div class="form-group">
            <label>Image URL (Optional)</label>
            <input type="text" formControlName="imageUrl">
          </div>
          <div class="form-group full">
            <label>Description</label>
            <textarea formControlName="description" rows="3"></textarea>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="productForm.invalid || loading">
            {{ loading ? 'Processing...' : (editingId ? 'Update Product' : 'Save Product') }}
          </button>
        </div>
      </form>
    </div>

    <!-- Grid -->
    <div class="products-grid animate-fade-in">
      <div class="product-card" *ngFor="let p of pagedProducts()">
        <div class="product-image">
          <img [src]="p.imageUrl || 'https://placehold.co/300x200?text=No+Image'" [alt]="p.name">
        </div>
        <div class="product-info">
          <div class="product-header">
            <span class="sku">SKU: {{ p.sku }}</span>
            <span class="expiry" *ngIf="p.expiryDate">Exp: {{ p.expiryDate | date:'shortDate' }}</span>
          </div>
          <h2 class="name">{{ p.name }}</h2>
          <p class="description">{{ p.description }}</p>
          <div class="product-pricing">
            <div class="price-item">
              <span class="label">Buy</span>
              <span class="value">{{ p.purchasePrice }}</span>
            </div>
            <div class="price-item">
              <span class="label">Sell</span>
              <span class="value">{{ p.price }}</span>
            </div>
            <div class="price-item">
              <span class="label">Stock</span>
              <span class="value" [class.low-stock]="p.stockQuantity < 10">{{ p.stockQuantity }}</span>
            </div>
          </div>
        </div>
        <div class="product-actions">
          <button class="btn btn-outline btn-sm" (click)="editProduct(p)">Edit</button>
          <button class="btn btn-outline btn-sm text-danger" (click)="deleteProduct(p.id!)">Delete</button>
        </div>
      </div>

      <div *ngIf="pagedProducts().length === 0" class="empty-state">
        <p>No products found.</p>
      </div>
    </div>

    <!-- Pagination -->
    <div class="pagination" *ngIf="totalPages() > 1">
      <button class="btn btn-outline btn-sm" [disabled]="currentPage === 0" (click)="changePage(-1)">← Prev</button>
      <span class="page-info">Page {{ currentPage + 1 }} of {{ totalPages() }}</span>
      <button class="btn btn-outline btn-sm" [disabled]="currentPage >= totalPages() - 1" (click)="changePage(1)">Next →</button>
    </div>
  `,
  styles: [`
    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .mb-2 { margin-bottom: 2rem; }
    .form-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
    .full { grid-column: span 4; }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 1.5rem; }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 2rem;
    }

    .product-card {
      background: white;
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
      display: flex;
      flex-direction: column;
    }

    .product-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); }

    .product-image { height: 200px; width: 100%; overflow: hidden; background: #f1f5f9; }
    .product-image img { width: 100%; height: 100%; object-fit: cover; }

    .product-info { padding: 1.5rem; flex: 1; }
    .product-header { display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.75rem; }
    .name { font-size: 1.25rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.5rem; }
    .description { font-size: 0.875rem; color: var(--text-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 1.25rem; }

    .product-pricing { display: flex; justify-content: space-between; padding-top: 1rem; border-top: 1px solid #f1f5f9; }
    .price-item { display: flex; flex-direction: column; }
    .price-item .label { font-size: 0.7rem; text-transform: uppercase; color: var(--text-muted); }
    .price-item .value { font-weight: 700; color: var(--text-main); }
    .low-stock { color: var(--danger); }

    .product-actions { padding: 1rem 1.5rem; background: #f8fafc; display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
    .text-danger { color: var(--danger) !important; border-color: #fee2e2 !important; }

    .empty-state { grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted); }

    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.5rem;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);
    }
    .page-info { font-size: 0.9rem; font-weight: 600; color: var(--text-muted); }
    .btn-sm { padding: 0.5rem 1.25rem; font-size: 0.875rem; }
  `]
})
export class ProductsComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private fb = inject(FormBuilder);
  private location = inject(Location);
  private notificationService = inject(NotificationService);

  allProducts = signal<Product[]>([]);
  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  showForm = false;
  editingId: number | null = null;
  currentPage = 0;
  readonly pageSize = 9;

  pagedProducts = () => {
    const start = this.currentPage * this.pageSize;
    return this.allProducts().slice(start, start + this.pageSize);
  };

  totalPages = () => Math.max(1, Math.ceil(this.allProducts().length / this.pageSize));

  productForm = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    description: [''],
    categoryId: [null as any, Validators.required],
    expiryDate: [''],
    imageUrl: ['']
  });

  loading = false;

  ngOnInit() {
    this.loadProducts();
    this.categoryService.getCategories().subscribe(res => this.categories.set(res.data));
  }

  loadProducts() {
    this.productService.getProducts().subscribe(res => {
      const data = res.data || [];
      this.allProducts.set(data.reverse());
      this.currentPage = 0; // Reset to first page on reload
    });
  }

  changePage(delta: number) {
    const next = this.currentPage + delta;
    if (next >= 0 && next < this.totalPages()) {
      this.currentPage = next;
    }
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.editingId = null;
      this.productForm.reset();
    }
  }

  onSubmit() {
    if (this.productForm.valid) {
      this.loading = true;
      const data = this.productForm.value as Product;
      if (this.editingId) {
        this.productService.updateProduct(this.editingId, data).subscribe({
          next: (res) => {
            this.loading = false;
            if (res.success) this.onSuccess('Product updated successfully!');
            else this.notificationService.showError(res.message);
          },
          error: (err) => {
            this.loading = false;
            this.notificationService.showError('Error updating product: ' + (err.error?.message || 'Check console'));
          }
        });
      } else {
        this.productService.addProduct(data).subscribe({
          next: (res) => {
            this.loading = false;
            if (res.success) this.onSuccess('Product added successfully!');
            else this.notificationService.showError(res.message);
          },
          error: (err) => {
            this.loading = false;
            this.notificationService.showError('Error adding product: ' + (err.error?.message || 'Check console'));
          }
        });
      }
    }
  }

  editProduct(p: Product) {
    this.editingId = p.id!;
    this.productForm.patchValue({
      name: p.name,
      sku: p.sku,
      description: p.description,
      categoryId: p.categoryId as any,
      expiryDate: p.expiryDate,
      imageUrl: p.imageUrl
    });
    this.showForm = true;
  }

  deleteProduct(id: number) {
    if (confirm('Delete this product?')) {
      this.productService.deleteProduct(id).subscribe(() => this.loadProducts());
    }
  }

  onSuccess(msg: string) {
    this.showForm = false;
    this.editingId = null;
    this.productForm.reset();
    this.loadProducts();
    this.notificationService.showSuccess(msg);
  }

  goBack() {
    this.location.back();
  }
}
