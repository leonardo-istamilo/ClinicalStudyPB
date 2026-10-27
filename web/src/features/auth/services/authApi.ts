import { apiRequest } from "../../../shared/api/apiClient";
import type { AuthUser } from "../types";

export type LoginResponse = {
  token: string;
  type: "Bearer";
  expiresAt: string;
  user: AuthUser;
};

export function loginWithApi(email: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function fetchCurrentUser(token: string): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/me", { token });
}
