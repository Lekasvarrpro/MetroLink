export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
}

export interface AuthenticatedUser {
  userId: string;
  fullName: string;
  email: string;
  roles: string[];
  expiresAt: Date | null;
}

export interface Station {
  id: number;
  name: string;
  code: string;
  operatorId: number;
}

export interface JourneyRequest {
  originStationId: number;
  destinationStationId: number;
  operatorId: number;
  distanceKm: number;
  isTransfer: boolean;
  previousJourneySpending: number;
}

export interface FareResponse {
  baseFare: number;
  distanceFare: number;
  transferDiscount: number;
  originalFare: number;
  finalFare: number;
  dailySpending: number;
  dailyCap: number;
  message: string;
}

export interface TicketSummary {
  id: number;
  qrToken: string;
  status: string;
  expiresAt: string;
}

export interface PlanJourneyResponse {
  journeyId: number;
  origin: string;
  destination: string;
  fare: FareResponse;
  ticket: TicketSummary;
}

export interface TapInResponse {
  message: string;
  journeyId: number;
  ticketStatus: string;
  journeyStatus: string;
  entryTime: string;
}

export interface TapOutResponse {
  message: string;
  journeyId: number;
  fareDeducted: number;
  remainingBalance: number;
  journeyStatus: string;
  ticketStatus: string;
  completedAt: string;
}

export interface WalletResponse {
  balance: number;
  message: string;
}

export interface SessionJourneyRecord {
  journeyId: number;
  originStationId: number;
  destinationStationId: number;
  originName: string;
  destinationName: string;
  operatorId: number;
  distanceKm: number;
  isTransfer: boolean;
  fare: FareResponse;
  ticketId: number;
  qrToken: string;
  ticketStatus: string;
  journeyStatus: 'Planned' | 'InProgress' | 'Completed' | string;
  expiresAt: string;
  createdAt: string;
  entryTime?: string;
  completedAt?: string;
}

export interface SessionTransactionRecord {
  id: string;
  type: 'Credit' | 'Debit';
  amount: number;
  balanceAfter: number;
  description: string;
  reference: string;
  timestamp: string;
}

export interface SessionNotificationRecord {
  id: string;
  title: string;
  message: string;
  category: 'journey' | 'wallet' | 'ticket' | 'fare' | 'system';
  severity: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

export interface ApiErrorInfo {
  status: number;
  message: string;
  isCorsOrNetwork: boolean;
  traceId?: string;
}
