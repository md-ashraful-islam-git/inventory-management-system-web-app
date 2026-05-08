import { Component, inject, OnInit, signal } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../core/services/notification.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SupplierService } from '../../core/services/supplier.service';
import { Supplier } from '../../core/models/ims.models';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="page-header" style="display: flex; flex-direction: column; align-items: flex-start; gap: 1rem;">
      <div style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
        <button class="btn btn-outline btn-sm" (click)="goBack()">← Back</button>
        <div class="header-actions">
          <button class="btn btn-primary" (click)="toggleForm()">
            {{ showForm ? 'Cancel' : '+ Add Supplier' }}
          </button>
        </div>
      </div>
      <div class="header-title">
        <div>
          <h1>Suppliers</h1>
          <p>Manage your business partners and vendors</p>
        </div>
      </div>
    </div>

    <!-- Form -->
    <div class="card animate-fade-in mb-2" *ngIf="showForm">
      <h3>{{ editingId ? 'Edit Supplier' : 'Add New Supplier' }}</h3>
      <form [formGroup]="supplierForm" (ngSubmit)="onSubmit()" class="supplier-form">
        <div class="form-row">
          <div class="form-group">
            <label>Supplier Name</label>
            <input type="text" formControlName="name" placeholder="Acme Corp">
          </div>
          <div class="form-group flex-1">
            <label>Address</label>
            <input type="text" formControlName="address" placeholder="123 Main St, City">
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="supplierForm.invalid">
            {{ editingId ? 'Update' : 'Save' }} Supplier
          </button>
        </div>
      </form>
    </div>

    <!-- List -->
    <div class="card animate-fade-in">
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Address</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of suppliers()">
              <td>#{{ s.id }}</td>
              <td class="font-bold">{{ s.name }}</td>
              <td>{{ s.address }}</td>
              <td>{{ s.created_at | date }}</td>
              <td class="actions">
                <button class="btn-icon" (click)="editSupplier(s)">✏️</button>
                <button class="btn-icon text-danger" (click)="deleteSupplier(s.id!)">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-header .header-title { display: flex; align-items: center; gap: 1rem; }
    .page-header h1 { font-size: 1.875rem; color: var(--text-main); }
    .form-row { display: flex; gap: 1.5rem; }
    .flex-1 { flex: 1; }
    .supplier-form { margin-top: 1.5rem; }
    .form-actions { display: flex; justify-content: flex-end; margin-top: 1rem; }
    .actions { display: flex; gap: 0.5rem; }
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.1rem; }
    .text-danger { color: var(--danger); }
    .font-bold { font-weight: 600; color: var(--text-main); }
  `]
})
export class SuppliersComponent implements OnInit {
  private supplierService = inject(SupplierService);
  private fb = inject(FormBuilder);
  private location = inject(Location);
  private notificationService = inject(NotificationService);

  suppliers = signal<Supplier[]>([]);
  showForm = false;
  editingId: number | null = null;

  supplierForm = this.fb.group({
    name: ['', Validators.required],
    address: ['', Validators.required]
  });

  ngOnInit() {
    this.loadSuppliers();
  }

  loadSuppliers() {
    this.supplierService.getSuppliers().subscribe(res => this.suppliers.set(res.data));
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.editingId = null;
      this.supplierForm.reset();
    }
  }

  onSubmit() {
    if (this.supplierForm.valid) {
      const data = this.supplierForm.value as Supplier;
      if (this.editingId) {
        this.supplierService.updateSupplier(this.editingId, data).subscribe((res) => {
          if (res.success) this.onSuccess('Supplier updated successfully!');
          else this.notificationService.showError(res.message);
        });
      } else {
        this.supplierService.addSupplier(data).subscribe((res) => {
          if (res.success) this.onSuccess('Supplier added successfully!');
          else this.notificationService.showError(res.message);
        });
      }
    }
  }

  editSupplier(s: Supplier) {
    this.editingId = s.id!;
    this.supplierForm.patchValue({
      name: s.name,
      address: s.address
    });
    this.showForm = true;
  }

  deleteSupplier(id: number) {
    if (confirm('Delete this supplier?')) {
      this.supplierService.deleteSupplier(id).subscribe((res) => {
        if (res.success) {
          this.loadSuppliers();
          this.notificationService.showSuccess('Supplier deleted successfully!');
        }
        else this.notificationService.showError(res.message);
      });
    }
  }

  onSuccess(msg: string) {
    this.showForm = false;
    this.editingId = null;
    this.supplierForm.reset();
    this.loadSuppliers();
    this.notificationService.showSuccess(msg);
  }

  goBack() {
    this.location.back();
  }
}
