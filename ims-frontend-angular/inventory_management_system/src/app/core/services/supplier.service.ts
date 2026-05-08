import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Supplier, ApiResponse } from '../models/ims.models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private api = inject(ApiService);

  getSuppliers(): Observable<ApiResponse<Supplier[]>> {
    return this.api.get<any>('suppliers/all').pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.suppliers || []
      }))
    );
  }

  addSupplier(supplier: Supplier): Observable<ApiResponse<Supplier>> {
    return this.api.post<any>('suppliers/add', supplier).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.supplier
      }))
    );
  }

  updateSupplier(id: number, supplier: Supplier): Observable<ApiResponse<Supplier>> {
    return this.api.put<any>(`suppliers/update/${id}`, supplier).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.supplier
      }))
    );
  }

  deleteSupplier(id: number): Observable<ApiResponse<any>> {
    return this.api.delete<any>(`suppliers/delete/${id}`).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res
      }))
    );
  }
}
