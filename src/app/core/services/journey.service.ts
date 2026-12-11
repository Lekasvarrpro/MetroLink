import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { JourneyRequest, PlanJourneyResponse } from '../../shared/models/api.models';

@Injectable({ providedIn: 'root' })
export class JourneyService {
  private readonly http = inject(HttpClient);

  planJourney(payload: JourneyRequest): Observable<PlanJourneyResponse> {
    return this.http.post<PlanJourneyResponse>(
      `${environment.apiBaseUrl}/api/Journeys/plan`,
      payload,
    );
  }
}
