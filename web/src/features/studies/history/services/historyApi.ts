import { apiRequest } from "../../../../shared/api/apiClient";
import type { ParticipantHistoryResponse } from "../types";

// RF15. Leitura: PESQUISADOR e COORDENADOR. O backend devolve o histórico consolidado
// (visitas agendadas, situação e resultados), com as visitas da mais antiga para a mais recente
// e 404 quando o participante não foi incluído no estudo. Não há parâmetros de filtro.
export function getParticipantHistory(
  token: string,
  studyId: string,
  participantId: string,
  signal?: AbortSignal,
) {
  return apiRequest<ParticipantHistoryResponse>(
    `/api/studies/${encodeURIComponent(studyId)}/included-participants/${encodeURIComponent(
      participantId,
    )}/history`,
    { token, signal },
  );
}