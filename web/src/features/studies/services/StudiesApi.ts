import { apiRequest } from "../../../shared/api/apiClient";
import type { PageResponse } from "../../users/services/usersApi";
import type { ResponsibleOption, Study, StudyRequest } from "../types";
 
// GET /api/studies: ADMIN, PESQUISADOR e COORDENADOR. A API ordena por createdAt desc.
export function listStudies(token: string, page = 0, size = 10, signal?: AbortSignal) {
  const search = new URLSearchParams({ page: String(page), size: String(size) });
  return apiRequest<PageResponse<Study>>(`/api/studies?${search}`, { token, signal });
}
export function getStudy(token: string, id: string) {
  return apiRequest<Study>(`/api/studies/${encodeURIComponent(id)}`, { token });
}
// POST e PUT: somente ADMIN e PESQUISADOR.
export function postStudy(token: string, body: StudyRequest) {
  return apiRequest<Study>("/api/studies", { method: "POST", token, body });
}
export function putStudy(token: string, id: string, body: StudyRequest) {
  return apiRequest<Study>(`/api/studies/${encodeURIComponent(id)}`, {
    method: "PUT",
    token,
    body,
  });
}
 
type UserSummary = { id: string; name: string; role: string; active: boolean };
 
// GET /api/users é exclusivo de ADMIN. O backend exige que o responsável seja um
// PESQUISADOR ativo; consideramos os 200 primeiros usuários.
export async function listResearchers(
  token: string,
  signal?: AbortSignal,
): Promise<ResponsibleOption[]> {
  const search = new URLSearchParams({ page: "0", size: "200" });
  const data = await apiRequest<PageResponse<UserSummary>>(`/api/users?${search}`, {
    token,
    signal,
  });
  return data.content
    .filter((user) => user.role === "PESQUISADOR" && user.active)
    .map((user) => ({ id: user.id, name: user.name }));
}