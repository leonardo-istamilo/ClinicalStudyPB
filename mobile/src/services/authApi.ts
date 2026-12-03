import {
  API_ENDPOINTS,
} from './apiConfig';
import {
  ApiHttpError,
} from './apiErrors';
import { apiRequest } from './apiClient';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
} from '../types/auth';

export async function login(
  request: LoginRequest
): Promise<LoginResponse> {
  try {
    return await apiRequest<LoginResponse>(API_ENDPOINTS.login, {
      method: 'POST',
      body: request,
    });
  } catch (error) {
    if (error instanceof ApiHttpError && error.status === 401) {
      throw new ApiHttpError(401, 'E-mail ou senha inválidos.');
    }

    throw error;
  }
}

export function getCurrentUser(token: string): Promise<AuthUser> {
  return apiRequest<AuthUser>(API_ENDPOINTS.me, { token });
}
