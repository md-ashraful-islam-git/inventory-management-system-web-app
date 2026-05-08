import { Component, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/ims.models';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
      <div class="header-title">
        <div>
          <h1>Categories</h1>
          <p>Organize your products with categories</p>
        </div>
      </div>
    </div>

    <div class="category-grid animate-fade-in">
      <div class="card add-card">
        <h3>Add New Category</h3>
        <div class="form-group">
          <input type="text" [(ngModel)]="newCategoryName" placeholder="e.g. Electronics, Food...">
        </div>
        <button class="btn btn-primary w-full" (click)="addCategory()" [disabled]="!newCategoryName">Add Category</button>
      </div>

      <div class="card list-card">
        <h3>Category List</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let cat of categories()">
                <td>#{{ cat.id }}</td>
                <td>
                  <input *ngIf="editingId === cat.id" type="text" [(ngModel)]="editingName" class="inline-edit">
                  <span *ngIf="editingId !== cat.id" class="font-bold">{{ cat.name }}</span>
                </td>
                <td class="actions">
                  <ng-container *ngIf="editingId === cat.id">
                    <button class="btn-icon text-success" (click)="saveEdit(cat.id!)">✅</button>
                    <button class="btn-icon text-danger" (click)="cancelEdit()">❌</button>
                  </ng-container>
                  <ng-container *ngIf="editingId !== cat.id">
                    <button class="btn-icon" (click)="startEdit(cat)">✏️</button>
                    <button class="btn-icon text-danger" (click)="deleteCategory(cat.id!)">🗑️</button>
                  </ng-container>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .category-grid { display: grid; grid-template-columns: 350px 1fr; gap: 2rem; align-items: start; }
    .add-card h3, .list-card h3 { margin-bottom: 1.5rem; }
    .w-full { width: 100%; }
    
    .inline-edit { padding: 0.25rem 0.5rem; border-radius: 4px; border: 1px solid var(--primary-color); }
    .actions { display: flex; gap: 0.5rem; }
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.1rem; }
    .text-success { color: var(--success); }
    .text-danger { color: var(--danger); }
    .font-bold { font-weight: 600; color: var(--text-main); }
  `]
})
export class CategoriesComponent implements OnInit {
  private categoryService = inject(CategoryService);
  private location = inject(Location);
  private notificationService = inject(NotificationService);

  categories = signal<Category[]>([]);
  newCategoryName = '';
  editingId: number | null = null;
  editingName = '';

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(res => this.categories.set(res.data));
  }

  addCategory() {
    if (this.newCategoryName) {
      this.categoryService.addCategory({ name: this.newCategoryName }).subscribe({
        next: (res) => {
          if (res.success) {
            this.newCategoryName = '';
            this.loadCategories();
            this.notificationService.showSuccess('Category added!');
          } else {
            this.notificationService.showError(res.message);
          }
        }
      });
    }
  }

  startEdit(cat: Category) {
    this.editingId = cat.id!;
    this.editingName = cat.name;
  }

  cancelEdit() {
    this.editingId = null;
    this.editingName = '';
  }

  saveEdit(id: number) {
    if (this.editingName) {
      this.categoryService.updateCategory(id, { name: this.editingName }).subscribe({
        next: (res) => {
          if (res.success) {
            this.editingId = null;
            this.loadCategories();
            this.notificationService.showSuccess('Category updated!');
          } else {
            this.notificationService.showError(res.message);
          }
        }
      });
    }
  }

  deleteCategory(id: number) {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.deleteCategory(id).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadCategories();
            this.notificationService.showSuccess('Category deleted!');
          } else {
            this.notificationService.showError(res.message);
          }
        },
        error: (err) => this.notificationService.showError('Cannot delete category: ' + (err.error?.message || 'Check for dependencies'))
      });
    }
  }

  goBack() {
    this.location.back();
  }
}
