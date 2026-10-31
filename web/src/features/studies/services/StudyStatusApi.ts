import { apiRequest } from "../../../shared/api/apiClient";
import type { Study, StudyStatus } from "../types";

/** RF07 — StudyController: PATCH /api/studies/{id}/status
 *  Body: { status: StudyStatus }, retorna StudyResponse completo.
 *  Autorizados no backend: PESQUISADOR e COORDENADOR. */
export function patchStudyStatus(token: string, id: string, status: StudyStatus): Promise<Study> {
  return apiRequest<Study>(`/api/studies/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    token,
    body: { status },
  });
}
