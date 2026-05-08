import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  get<T>(path: string, params: any = {}): Observable<T> {
    const options = { params: this.createParams(params) };
    return this.http.get<T>(`${this.apiUrl}/${path}`, options);
  }

  post<T>(path: string, body: any = {}, params: any = {}): Observable<T> {
    const options = { params: this.createParams(params) };
    return this.http.post<T>(`${this.apiUrl}/${path}`, body, options);
  }

  put<T>(path: string, body: any = {}, params: any = {}): Observable<T> {
    const options = { params: this.createParams(params) };
    return this.http.put<T>(`${this.apiUrl}/${path}`, body, options);
  }

  delete<T>(path: string, params: any = {}): Observable<T> {
    const options = { params: this.createParams(params) };
    return this.http.delete<T>(`${this.apiUrl}/${path}`, options);
  }

  private createParams(params: any): HttpParams {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined) {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return httpParams;
  }
}
