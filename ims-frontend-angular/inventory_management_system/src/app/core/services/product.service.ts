import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Product, ApiResponse } from '../models/ims.models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/products`;

  getProducts(searchText: string = ''): Observable<ApiResponse<Product[]>> {
    let params = new HttpParams();
    if (searchText) params = params.set('searchText', searchText);
    return this.http.get<any>(`${this.apiUrl}/all`, { params }).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.products || []
      }))
    );
  }

  getProductById(id: number): Observable<ApiResponse<Product>> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.product
      }))
    );
  }

  addProduct(product: Product): Observable<ApiResponse<Product>> {
    const formData = this.createFormData(product);
    return this.http.post<any>(`${this.apiUrl}/add`, formData).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.product
      }))
    );
  }

  updateProduct(id: number, product: Product): Observable<ApiResponse<Product>> {
    const formData = this.createFormData(product);
    formData.set('productId', id.toString());
    return this.http.put<any>(`${this.apiUrl}/update`, formData).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res.product
      }))
    );
  }

  deleteProduct(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<any>(`${this.apiUrl}/delete/${id}`).pipe(
      map(res => ({
        success: res.status === 200,
        message: res.message,
        data: res
      }))
    );
  }

  private createFormData(product: Product): FormData {
    const formData = new FormData();
    if (product.name) formData.append('name', product.name);
    if (product.sku) formData.append('sku', product.sku);
    if (product.stockQuantity !== undefined) formData.append('stockQuantity', product.stockQuantity.toString());
    if (product.categoryId) formData.append('categoryId', product.categoryId.toString());
    if (product.description) formData.append('description', product.description);
    if (product.imageUrl) formData.append('imageUrl', product.imageUrl);
    if (product.expiryDate) {
      // Backend expects yyyy-MM-dd HH:mm:ss
      const date = new Date(product.expiryDate);
      const formattedDate = date.toISOString().replace('T', ' ').substring(0, 19);
      formData.append('expiryDate', formattedDate);
    }
    return formData;
  }
}
