// src/app/core/services/auth.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _token = signal<string | null>(null);
  private _refresh = signal<string | null>(null);
  constructor(private http: HttpClient) {}

  setToken(token: string, refresh?: string) {
    this._token.set(token);
    if (refresh) this._refresh.set(refresh);
  }
  clearToken() {
    this._token.set(null);
    this._refresh.set(null);
  }
  get token() {
    return this._token();
  }
  get refreshToken() {
    return this._refresh();
  }
  get isAuthenticated() {
    return !!this._token();
  }

  refresh() {
    const rt = this.refreshToken;
    if (!rt) throw new Error('No refresh token');
    return this.http.post<{ token: string; refreshToken?: string }>(
      `${environment.apiBaseUrl}/auth/refresh`,
      { refreshToken: rt }
    );
  }
}
