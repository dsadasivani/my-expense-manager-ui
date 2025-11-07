import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Expense, PagedResponse } from '../../models/expense.model';
import { Observable } from 'rxjs';
import { buildParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private base = `${environment.apiBaseUrl}/expenses`;

  constructor(private http: HttpClient) {}

  list(page = 0, size = 10, search = '', sort = 'date,desc', from?: string, to?: string) {
    const params = buildParams({
      page,
      size,
      sort,
      ...(search ? { search } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
    });
    return this.http.get<PagedResponse<Expense>>(this.base, { params });
  }

  get(id: string): Observable<Expense> {
    return this.http.get<Expense>(`${this.base}/${id}`);
  }

  create(payload: Omit<Expense, 'id'>): Observable<Expense> {
    return this.http.post<Expense>(this.base, payload);
  }

  update(id: string, payload: Partial<Expense>): Observable<Expense> {
    return this.http.put<Expense>(`${this.base}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
  summary(from: string, to: string) {
    return this.http.get<{ total: number }>(`${this.base}/summary`, { params: { from, to } });
  }
  topCategories(month: string) {
    return this.http.get<{ items: { category: string; amount: number }[] }>(
      `${this.base}/top-categories`,
      { params: { month } }
    );
  }
  trend(months = 6) {
    return this.http.get<{ points: { month: string; total: number }[] }>(`${this.base}/trend`, {
      params: { months },
    });
  }
  createSeries(payload: Omit<Expense, 'id'>) {
    return this.http.post<Expense>(`${this.base}/series`, payload);
  }
}
