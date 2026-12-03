import { API_ENDPOINTS } from './apiConfig';
import { apiRequest } from './apiClient';
import type { Study } from '../types/study';
import type { MyVisitsResponse } from '../types/visit';

export function getMyStudies(token: string): Promise<Study[]> {
  return apiRequest<Study[]>(API_ENDPOINTS.myStudies, { token });
}

export function getMyVisits(token: string): Promise<MyVisitsResponse> {
  return apiRequest<MyVisitsResponse>(API_ENDPOINTS.myVisits, { token });
}
