import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorInfo } from '../../shared/models/api.models';

export function parseApiError(error: unknown, fallback = 'An unexpected error occurred.'): ApiErrorInfo {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return {
        status: 0,
        isCorsOrNetwork: true,
        message:
          'Unable to reach the MetroLink API from the browser. This may be caused by a network outage, mixed-content blocking (HTTP vs HTTPS), or missing CORS headers on the backend.',
      };
    }

    const body = error.error;
    let serverMessage = '';
    let traceId: string | undefined;

    if (typeof body === 'string' && body.trim().length > 0) {
      serverMessage = body;
    } else if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>;
      const rawMsg = record['message'] ?? record['Message'] ?? record['title'];
      if (typeof rawMsg === 'string' && rawMsg.trim().length > 0) {
        serverMessage = rawMsg;
      }
      if (typeof record['traceId'] === 'string') {
        traceId = record['traceId'];
      } else if (typeof record['TraceId'] === 'string') {
        traceId = record['TraceId'];
      }
    }

    if (!serverMessage) {
      if (error.status === 401) {
        serverMessage = 'Authentication failed or your session has expired. Please sign in again.';
      } else if (error.status === 403) {
        serverMessage = 'You do not have permission to perform this action.';
      } else if (error.status === 404) {
        serverMessage = 'The requested resource could not be found.';
      } else if (error.status >= 500) {
        serverMessage = 'The MetroLink API server encountered an internal error. Please try again shortly.';
      } else {
        serverMessage = fallback;
      }
    }

    return {
      status: error.status,
      isCorsOrNetwork: false,
      message: serverMessage,
      traceId,
    };
  }

  if (error instanceof Error) {
    return {
      status: -1,
      isCorsOrNetwork: false,
      message: error.message || fallback,
    };
  }

  return {
    status: -1,
    isCorsOrNetwork: false,
    message: fallback,
  };
}
