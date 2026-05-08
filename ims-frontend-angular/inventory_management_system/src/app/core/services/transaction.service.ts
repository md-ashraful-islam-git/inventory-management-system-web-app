import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Transaction, TransactionStatus, ApiResponse } from '../models/ims.models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private api = inject(ApiService);

  getAllTransactions(params: any): Observable<ApiResponse<Transaction[]>> {
    return this.api.get<any>('transactions/all', params).pipe(
      map(res => ({
        success: res.success !== undefined ? res.success : res.status === 200,
        message: res.message,
        data: res.data || res.transactions || [],
        totalPages: res.totalPages,
        totalElement: res.totalElement
      }))
    );
  }

  getTransactionById(id: number): Observable<ApiResponse<Transaction>> {
    return this.api.get<any>(`transactions/${id}`).pipe(
      map(res => ({
        success: res.success !== undefined ? res.success : res.status === 200,
        message: res.message,
        data: res.data || res.transaction
      }))
    );
  }

  updateTransactionStatus(id: number, status: TransactionStatus): Observable<ApiResponse<Transaction>> {
    return this.api.put<any>(`transactions/update/${id}`, {}, { status }).pipe(
      map(res => ({
        success: res.success !== undefined ? res.success : res.status === 200,
        message: res.message,
        data: res.data || res.transaction
      }))
    );
  }

  purchase(data: any): Observable<ApiResponse<any>> {
    return this.api.post<any>('transactions/purchase', data).pipe(
      map(res => ({
        success: res.success !== undefined ? res.success : res.status === 200,
        message: res.message,
        data: res.data || res
      }))
    );
  }

  sell(data: any): Observable<ApiResponse<any>> {
    return this.api.post<any>('transactions/sell', data).pipe(
      map(res => ({
        success: res.success !== undefined ? res.success : res.status === 200,
        message: res.message,
        data: res.data || res
      }))
    );
  }
}
