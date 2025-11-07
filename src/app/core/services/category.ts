// src/app/core/services/category.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Category {
  id: string;
  name: string;
  color?: string;
}
@Injectable({ providedIn: 'root' })
export class CategoryService {
  private base = `${environment.apiBaseUrl}/categories`;
  constructor(private http: HttpClient) {}
  list() {
    return this.http.get<Category[]>(this.base);
  }
  create(p: Omit<Category, 'id'>) {
    return this.http.post<Category>(this.base, p);
  }
  update(id: string, p: Partial<Category>) {
    return this.http.put<Category>(`${this.base}/${id}`, p);
  }
  delete(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
