import { API_ENDPOINTS } from './apiConfig';
import { apiRequest } from './apiClient';
import type { Study } from '../types/study';

export function getMyStudies(token: string): Promise<Study[]> {
  return apiRequest<Study[]>(API_ENDPOINTS.myStudies, { token });
}
