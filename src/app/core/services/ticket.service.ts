import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TapInResponse, TapOutResponse } from '../../shared/models/api.models';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  /**
   * Backend expects `[FromBody] string qrToken`, which in ASP.NET Core JSON
   * binding requires a JSON string literal (e.g. `"HEXTOKEN..."`).
   */
  tapIn(qrToken: string): Observable<TapInResponse> {
    return this.http.post<TapInResponse>(
      `${environment.apiBaseUrl}/api/Tickets/tap-in`,
      JSON.stringify(qrToken.trim()),
      { headers: this.jsonHeaders },
    );
  }

  tapOut(qrToken: string): Observable<TapOutResponse> {
    return this.http.post<TapOutResponse>(
      `${environment.apiBaseUrl}/api/Tickets/tap-out`,
      JSON.stringify(qrToken.trim()),
      { headers: this.jsonHeaders },
    );
  }
}
