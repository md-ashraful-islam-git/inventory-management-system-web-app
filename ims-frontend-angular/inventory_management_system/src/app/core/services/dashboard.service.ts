import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiResponse, DashboardData } from '../models/ims.models';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private api = inject(ApiService);

  getDashboardData(): Observable<ApiResponse<DashboardData>> {
    // Backend endpoint: GET /api/dashboard/stats
    return this.api.get<any>('dashboard/stats').pipe(
      map(res => ({
        success: res.success !== undefined ? res.success : res.status === 200,
        message: res.message,
        data: res.data || res.dashboard
      }))
    );
  }
}
