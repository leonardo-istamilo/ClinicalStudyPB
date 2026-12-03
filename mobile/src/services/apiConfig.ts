const DEFAULT_API_URL = 'http://localhost:8080';

export function getApiBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const baseUrl = configuredUrl || DEFAULT_API_URL;

  return baseUrl.replace(/\/+$/, '');
}

export const API_ENDPOINTS = {
  login: '/api/auth/login',
  me: '/api/auth/me',
  myStudies: '/api/me/studies',
  participantStudies: '/api/participant/studies',
  myVisits: '/api/me/visits',
  myRescheduleRequests: '/api/me/reschedule-requests',
} as const;
