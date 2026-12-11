import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Station } from '../../shared/models/api.models';

@Injectable({ providedIn: 'root' })
export class StationsService {
  private readonly http = inject(HttpClient);

  getStations(): Observable<Station[]> {
    return this.http.get<Station[]>(`${environment.apiBaseUrl}/api/Stations`);
  }

  getOperatorSummary(operatorId: number, stationCode?: string): { label: string; mode: string } {
    const code = (stationCode ?? '').toUpperCase();
    if (code.startsWith('DMRC') || operatorId === 1) {
      return { label: `Operator #${operatorId} · Metro`, mode: 'Metro' };
    }
    if (code.startsWith('DTC') || operatorId === 2) {
      return { label: `Operator #${operatorId} · Bus`, mode: 'Bus' };
    }
    return { label: `Operator #${operatorId}`, mode: 'Transit' };
  }
}
