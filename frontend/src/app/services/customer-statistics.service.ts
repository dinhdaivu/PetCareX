import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { CustomerStatistics, InactiveCustomer, SpendingTrend } from '../models/customer.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CustomerStatisticsService {
  private apiUrl = `${environment.apiUrl}/api/customers`;

  constructor(private http: HttpClient) {}

  getStatistics(): Observable<CustomerStatistics> {
    return this.http.get<CustomerStatistics>(`${this.apiUrl}/statistics/overview`);
  }

  getInactiveCustomers(days: number = 30): Observable<InactiveCustomer[]> {
    return this.http.get<InactiveCustomer[]>(`${this.apiUrl}/statistics/inactive?days=${days}`);
  }

  getSpendingTrends(months: number = 12): Observable<SpendingTrend[]> {
    return this.http.get<SpendingTrend[]>(`${this.apiUrl}/statistics/trends?months=${months}`);
  }

  getCustomersByTier(tier: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/tier/${encodeURIComponent(tier)}`);
  }

  exportCustomersToCSV(): Observable<Blob> {
    return this.http.get<{ csv: string }>(`${this.apiUrl}/export/csv`).pipe(
      map(({ csv }) => new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    );
  }
}
