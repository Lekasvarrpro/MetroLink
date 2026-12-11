import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FareResponse, JourneyRequest } from '../../shared/models/api.models';

@Injectable({ providedIn: 'root' })
export class FareService {
  private readonly http = inject(HttpClient);

  calculateFare(payload: JourneyRequest): Observable<FareResponse> {
    return this.http.post<FareResponse>(`${environment.apiBaseUrl}/api/Fare/calculate`, payload);
  }
}
