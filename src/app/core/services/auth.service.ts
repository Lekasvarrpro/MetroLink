import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponse,
  AuthenticatedUser,
  LoginRequest,
  RegisterRequest,
} from '../../shared/models/api.models';

const TOKEN_STORAGE_KEY = 'metrolink_jwt_token';

const CLAIM_ID = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';
const CLAIM_NAME = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name';
const CLAIM_EMAIL = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress';
const CLAIM_ROLE = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly _token = signal<string | null>(this.readStoredToken());

  readonly token = this._token.asReadonly();

  readonly user = computed<AuthenticatedUser | null>(() => {
    const raw = this._token();
    if (!raw) return null;
    return this.decodeToken(raw);
  });

  readonly isAuthenticated = computed<boolean>(() => {
    const current = this.user();
    if (!current) return false;
    if (current.expiresAt && current.expiresAt.getTime() <= Date.now()) {
      return false;
    }
    return true;
  });

  readonly isAdmin = computed<boolean>(() => {
    const current = this.user();
    return current?.roles.some((r) => r.toLowerCase() === 'admin') ?? false;
  });

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/api/Auth/register`, payload)
      .pipe(tap((res) => this.persistSession(res.token)));
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/api/Auth/login`, payload)
      .pipe(tap((res) => this.persistSession(res.token)));
  }

  logout(redirectTo = '/auth/login'): void {
    this._token.set(null);
    if (this.isBrowser) {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    void this.router.navigateByUrl(redirectTo);
  }

  getValidToken(): string | null {
    const raw = this._token();
    if (!raw) return null;
    const parsed = this.decodeToken(raw);
    if (!parsed) return null;
    if (parsed.expiresAt && parsed.expiresAt.getTime() <= Date.now()) {
      this._token.set(null);
      if (this.isBrowser) {
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
      }
      return null;
    }
    return raw;
  }

  private persistSession(token: string): void {
    if (!token) return;
    this._token.set(token);
    if (this.isBrowser) {
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } catch {
        // Ignore storage errors
      }
    }
  }

  private readStoredToken(): string | null {
    if (!this.isBrowser) return null;
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) return null;
      const decoded = this.decodeToken(token);
      if (decoded?.expiresAt && decoded.expiresAt.getTime() <= Date.now()) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        return null;
      }
      return token;
    } catch {
      return null;
    }
  }

  private decodeToken(token: string): AuthenticatedUser | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

      let jsonString: string;
      if (this.isBrowser && typeof atob === 'function') {
        const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
        jsonString = new TextDecoder().decode(bytes);
      } else {
        jsonString = Buffer.from(padded, 'base64').toString('utf8');
      }

      const payload = JSON.parse(jsonString) as Record<string, unknown>;
      const rawRole = payload[CLAIM_ROLE] ?? payload['role'];
      const roles = Array.isArray(rawRole)
        ? rawRole.map(String)
        : typeof rawRole === 'string'
          ? [rawRole]
          : [];

      const expSeconds = typeof payload['exp'] === 'number' ? payload['exp'] : null;

      return {
        userId: String(payload[CLAIM_ID] ?? payload['sub'] ?? ''),
        fullName: String(payload[CLAIM_NAME] ?? payload['name'] ?? 'MetroLink Passenger'),
        email: String(payload[CLAIM_EMAIL] ?? payload['email'] ?? ''),
        roles,
        expiresAt: expSeconds ? new Date(expSeconds * 1000) : null,
      };
    } catch {
      return null;
    }
  }
}
