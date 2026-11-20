import { apiRequest } from "../../../../../shared/api/apiClient";
import type { ScheduleVisitInput, ScheduledVisit, ScheduledVisitStatus } from "../types";

// RF12 / Task #3841 e RF13 / Task #3867. Escrita (POST e PATCH): somente COORDENADOR.
// Leitura (GET): COORDENADOR e PESQUISADOR.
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

// RF13 / #3867: AGENDADA -> REALIZADA, AUSENTE ou CANCELADA, uma única vez (situações finais não
// retornam; outra transição devolve 409). Devolve o agendamento já atualizado.
export function patchScheduledVisitStatus(
  token: string,
  studyId: string,
  scheduledVisitId: string,
  status: ScheduledVisitStatus,
) {
  return apiRequest<ScheduledVisit>(
    `${scheduledVisitsPath(studyId)}/${encodeURIComponent(scheduledVisitId)}/status`,
    { method: "PATCH", token, body: { status } },
  );
}
