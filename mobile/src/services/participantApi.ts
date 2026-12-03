import { API_ENDPOINTS } from './apiConfig';
import { apiRequest } from './apiClient';
import { ApiHttpError } from './apiErrors';
import type { Study } from '../types/study';
import type {
  MyVisitsResponse,
  VisitConfirmationResponse,
  VisitRescheduleRequestResponse,
} from '../types/visit';

export function getMyStudies(token: string): Promise<Study[]> {
  return apiRequest<Study[]>(API_ENDPOINTS.myStudies, { token });
}

export function getMyVisits(token: string): Promise<MyVisitsResponse> {
  return apiRequest<MyVisitsResponse>(API_ENDPOINTS.myVisits, { token });
}

export function getMyVisitConfirmation(
  token: string,
  scheduledVisitId: string
): Promise<VisitConfirmationResponse | null> {
  const path = `${API_ENDPOINTS.myVisits}/${encodeURIComponent(scheduledVisitId)}/confirmation`;

  return apiRequest<VisitConfirmationResponse>(path, { token }).catch(error => {
    if (error instanceof ApiHttpError && error.status === 404) {
      return null;
    }

    throw error;
  });
}

export function confirmMyVisit(
  token: string,
  scheduledVisitId: string
): Promise<VisitConfirmationResponse> {
  const path = `${API_ENDPOINTS.myVisits}/${encodeURIComponent(scheduledVisitId)}/confirmation`;
  return apiRequest<VisitConfirmationResponse>(path, {
    method: 'POST',
    token,
  });
}

export function requestMyVisitReschedule(
  token: string,
  scheduledVisitId: string,
  proposedAt: string,
  reason: string
): Promise<VisitRescheduleRequestResponse> {
  const path = `${API_ENDPOINTS.myVisits}/${encodeURIComponent(scheduledVisitId)}/reschedule-requests`;
  return apiRequest<VisitRescheduleRequestResponse>(path, {
    method: 'POST',
    token,
    body: {
      proposedAt,
      reason: reason.trim() || null,
    },
  });
}

export function getMyVisitRescheduleRequests(
  token: string
): Promise<VisitRescheduleRequestResponse[]> {
  return apiRequest<VisitRescheduleRequestResponse[]>(
    API_ENDPOINTS.myRescheduleRequests,
    { token }
  );
}
