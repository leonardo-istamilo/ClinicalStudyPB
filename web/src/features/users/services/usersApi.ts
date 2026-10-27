import { apiRequest } from "../../../shared/api/apiClient";
import type { User, UserRole } from "../types";

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};
export type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};
export type UpdateUserInput = {
  name: string;
  role: UserRole;
  active: boolean;
  password?: string;
};

export function listUsers(token: string, page = 0, size = 10, signal?: AbortSignal) {
  // Não passa array JSON como parâmetro de sort (erro 500 observado no Swagger).
  const search = new URLSearchParams({ page: String(page), size: String(size) });
  return apiRequest<PageResponse<User>>(`/api/users?${search}`, { token, signal });
}
export function getUser(token: string, id: string) {
  return apiRequest<User>(`/api/users/${encodeURIComponent(id)}`, { token });
}
export function postUser(token: string, body: CreateUserInput) {
  return apiRequest<User>("/api/users", { method: "POST", token, body });
}
export function putUser(token: string, id: string, body: UpdateUserInput) {
  return apiRequest<User>(`/api/users/${encodeURIComponent(id)}`, { method: "PUT", token, body });
}
