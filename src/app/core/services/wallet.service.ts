import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WalletResponse } from '../../shared/models/api.models';

@Injectable({ providedIn: 'root' })
export class WalletService {
  private readonly http = inject(HttpClient);
  private readonly jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  getBalance(): Observable<WalletResponse> {
    return this.http.get<WalletResponse>(`${environment.apiBaseUrl}/api/Wallet/balance`);
  }

  /**
   * Backend expects `[FromBody] decimal amount`, which in ASP.NET Core JSON
   * binding requires a raw JSON number (e.g. `500`).
   */
  topUp(amount: number): Observable<WalletResponse> {
    return this.http.post<WalletResponse>(
      `${environment.apiBaseUrl}/api/Wallet/topup`,
      JSON.stringify(amount),
      { headers: this.jsonHeaders },
    );
  }
}
