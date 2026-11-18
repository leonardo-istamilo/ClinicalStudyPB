import { apiRequest } from "../../../../../shared/api/apiClient";
import type { ScheduleVisitInput, ScheduledVisit } from "../types";

// RF12 / Task #3841. Escrita (POST): somente COORDENADOR. Leitura (GET): COORDENADOR e PESQUISADOR.
// O backend valida de novo: data futura, visita do mesmo estudo, participante incluído e
// agendamento duplicado (HTTP 409).
function scheduledVisitsPath(studyId: string) {
  return `/api/studies/${encodeURIComponent(studyId)}/scheduled-visits`;
}

// Sem paginação. A lista traz só ids: nomes de participante e visita são resolvidos na tela.
export function listScheduledVisits(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<ScheduledVisit[]>(scheduledVisitsPath(studyId), { token, signal });
}

export function postScheduledVisit(token: string, studyId: string, body: ScheduleVisitInput) {
  return apiRequest<ScheduledVisit>(scheduledVisitsPath(studyId), {
    method: "POST",
    token,
    body,
  });
}
