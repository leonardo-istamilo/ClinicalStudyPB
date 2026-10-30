import { apiRequest } from "../../../shared/api/apiClient";
import type { StudyStatus } from "../types";

/**
 * CONTRATO PROVISORIO - NAO EXISTE NA MAIN AINDA.
 * Antes de habilitar em producao/testes integrados, alinhar a Task #3605:
 * metodo, caminho, DTO, resposta e perfis permitidos.
 *
 * Hipotese atual: PUT /api/studies/{id}/status com { status }.
 * A confirmacao de sucesso depende da resposta HTTP; nao alterar estado local
 * antecipadamente.
 */
export function putStudyStatus(token: string, id: string, status: StudyStatus): Promise<unknown> {
  return apiRequest<unknown>(`/api/studies/${encodeURIComponent(id)}/status`, {
    method: "PUT",
    token,
    body: { status },
  });
}
