import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { AuthService } from './auth.service';
import { FareService } from './fare.service';
import { JourneyService } from './journey.service';
import { StationsService } from './stations.service';
import { TicketService } from './ticket.service';
import { WalletService } from './wallet.service';

describe('MetroLink API Services & Auth Interceptor', () => {
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let stationsService: StationsService;
  let fareService: FareService;
  let journeyService: JourneyService;
  let ticketService: TicketService;
  let walletService: WalletService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    stationsService = TestBed.inject(StationsService);
    fareService = TestBed.inject(FareService);
    journeyService = TestBed.inject(JourneyService);
    ticketService = TestBed.inject(TicketService);
    walletService = TestBed.inject(WalletService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should authenticate, store JWT, and attach Bearer header on protected endpoints', () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(
      JSON.stringify({
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier': 'user-1',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name': 'Aarav Sharma',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress': 'aarav@example.com',
        'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': 'Passenger',
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    );
    const fakeJwt = `${header}.${payload}.sig`;

    authService.login({ email: 'aarav@example.com', password: 'Password1' }).subscribe();
    const loginReq = httpMock.expectOne(`${environment.apiBaseUrl}/api/Auth/login`);
    expect(loginReq.request.method).toBe('POST');
    expect(loginReq.request.headers.has('Authorization')).toBe(false);
    loginReq.flush({ message: 'Login successful.', token: fakeJwt });

    expect(authService.isAuthenticated()).toBe(true);
    expect(authService.user()?.fullName).toBe('Aarav Sharma');

    walletService.getBalance().subscribe();
    const walletReq = httpMock.expectOne(`${environment.apiBaseUrl}/api/Wallet/balance`);
    expect(walletReq.request.method).toBe('GET');
    expect(walletReq.request.headers.get('Authorization')).toBe(`Bearer ${fakeJwt}`);
    walletReq.flush({ balance: 250, message: 'Wallet balance retrieved successfully.' });
  });

  it('should call GET /api/Stations', () => {
    stationsService.getStations().subscribe((res) => {
      expect(res.length).toBe(1);
      expect(res[0].code).toBe('DMRC-RC');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/api/Stations`);
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, name: 'Rajiv Chowk', code: 'DMRC-RC', operatorId: 1 }]);
  });

  it('should call POST /api/Fare/calculate and POST /api/Journeys/plan with JourneyRequestDTO', () => {
    const dto = {
      originStationId: 1,
      destinationStationId: 2,
      operatorId: 1,
      distanceKm: 5,
      isTransfer: true,
      previousJourneySpending: 0,
    };

    fareService.calculateFare(dto).subscribe((fare) => {
      expect(fare.finalFare).toBe(10);
    });
    const fareReq = httpMock.expectOne(`${environment.apiBaseUrl}/api/Fare/calculate`);
    expect(fareReq.request.method).toBe('POST');
    expect(fareReq.request.body).toEqual(dto);
    fareReq.flush({
      baseFare: 10,
      distanceFare: 10,
      transferDiscount: 10,
      originalFare: 20,
      finalFare: 10,
      dailySpending: 10,
      dailyCap: 100,
      message: 'TransferSaver discount applied successfully.',
    });

    journeyService.planJourney(dto).subscribe((plan) => {
      expect(plan.journeyId).toBe(42);
      expect(plan.ticket.qrToken).toBe('ABCDEF1234');
    });
    const planReq = httpMock.expectOne(`${environment.apiBaseUrl}/api/Journeys/plan`);
    expect(planReq.request.method).toBe('POST');
    planReq.flush({
      journeyId: 42,
      origin: 'Rajiv Chowk',
      destination: 'Kashmere Gate',
      fare: {
        baseFare: 10,
        distanceFare: 10,
        transferDiscount: 10,
        originalFare: 20,
        finalFare: 10,
        dailySpending: 10,
        dailyCap: 100,
        message: 'TransferSaver discount applied successfully.',
      },
      ticket: {
        id: 7,
        qrToken: 'ABCDEF1234',
        status: 'Active',
        expiresAt: '2026-12-11T21:00:00Z',
      },
    });
  });

  it('should serialize raw JSON string for tap-in/tap-out and raw JSON number for top-up', () => {
    ticketService.tapIn('TOKEN_XYZ').subscribe();
    const tapInReq = httpMock.expectOne(`${environment.apiBaseUrl}/api/Tickets/tap-in`);
    expect(tapInReq.request.body).toBe('"TOKEN_XYZ"');
    tapInReq.flush({
      message: 'Gate entry successful.',
      journeyId: 1,
      ticketStatus: 'Active',
      journeyStatus: 'InProgress',
      entryTime: '2026-12-11T18:00:00Z',
    });

    walletService.topUp(500).subscribe();
    const topupReq = httpMock.expectOne(`${environment.apiBaseUrl}/api/Wallet/topup`);
    expect(topupReq.request.body).toBe('500');
    topupReq.flush({ balance: 500, message: 'Demo top-up successful.' });
  });
});
