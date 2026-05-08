import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Category, ApiResponse } from '../models/ims.models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private api = inject(ApiService);

  getCategories(): Observable<ApiResponse<Category[]>> {
    return this.api.get<any>('categories/all').pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.categories || []
      }))
    );
  }

  addCategory(category: Category): Observable<ApiResponse<Category>> {
    return this.api.post<any>('categories/add', category).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.category
      }))
    );
  }

  updateCategory(id: number, category: Category): Observable<ApiResponse<Category>> {
    return this.api.put<any>(`categories/update/${id}`, category).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.category
      }))
    );
  }

  deleteCategory(id: number): Observable<ApiResponse<any>> {
    return this.api.delete<any>(`categories/delete/${id}`).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res
      }))
    );
  }
}
