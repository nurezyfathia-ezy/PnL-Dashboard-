// src/app/services/pnl.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { PnLRecord, PnLSummary, FilterState } from '../models/pnl.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PnLService {

  private apiUrl = environment.apiUrl; // e.g. http://localhost:3000/api

  constructor(private http: HttpClient) {}

  /**
   * Fetch PnL records from the backend (which queries your DB).
   * Backend endpoint: GET /api/pnl?dateFrom=...&dateTo=...&category=...&region=...&groupBy=...
   */
  getPnLData(filters: FilterState): Observable<PnLRecord[]> {
    let params = new HttpParams()
      .set('dateFrom', filters.dateFrom)
      .set('dateTo', filters.dateTo)
      .set('groupBy', filters.groupBy);

    if (filters.category) params = params.set('category', filters.category);
    if (filters.region)   params = params.set('region', filters.region);

    return this.http.get<PnLRecord[]>(`${this.apiUrl}/pnl`, { params })
      .pipe(catchError(this.handleError));
  }

  /**
   * Fetch aggregated KPI summary.
   * Backend endpoint: GET /api/pnl/summary?...
   */
  getPnLSummary(filters: FilterState): Observable<PnLSummary> {
    let params = new HttpParams()
      .set('dateFrom', filters.dateFrom)
      .set('dateTo', filters.dateTo);

    if (filters.category) params = params.set('category', filters.category);
    if (filters.region)   params = params.set('region', filters.region);

    return this.http.get<PnLSummary>(`${this.apiUrl}/pnl/summary`, { params })
      .pipe(catchError(this.handleError));
  }

  /** Fetch distinct categories for filter dropdown */
  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/pnl/categories`)
      .pipe(catchError(this.handleError));
  }

  /** Fetch distinct regions for filter dropdown */
  getRegions(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/pnl/regions`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('PnL API Error:', error);
    return throwError(() => new Error(error?.message || 'API Error'));
  }
}
