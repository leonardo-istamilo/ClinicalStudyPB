import { apiRequest } from "../../../../shared/api/apiClient";
import type { ActivityInput, PlannedVisit, VisitActivity, VisitInput } from "../types";

// RF06. Escrita (POST/PUT): somente PESQUISADOR. Leitura (GET): PESQUISADOR e COORDENADOR.
// Não há GET por id nem DELETE: a edição localiza visita e atividade na lista do estudo.
function visitsPath(studyId: string) {
  return `/api/studies/${encodeURIComponent(studyId)}/visits`;
}

function activitiesPath(studyId: string, visitId: string) {
  return `${visitsPath(studyId)}/${encodeURIComponent(visitId)}/activities`;
}

// Sem paginação, ordenada pela ordem da visita, e cada visita já traz suas atividades.
export function listVisits(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<PlannedVisit[]>(visitsPath(studyId), { token, signal });
}

export function postVisit(token: string, studyId: string, body: VisitInput) {
  return apiRequest<PlannedVisit>(visitsPath(studyId), { method: "POST", token, body });
}

export function putVisit(token: string, studyId: string, visitId: string, body: VisitInput) {
  return apiRequest<PlannedVisit>(`${visitsPath(studyId)}/${encodeURIComponent(visitId)}`, {
    method: "PUT",
    token,
    body,
  });
}

export function postActivity(
  token: string,
  studyId: string,
  visitId: string,
  body: ActivityInput,
) {
  return apiRequest<VisitActivity>(activitiesPath(studyId, visitId), {
    method: "POST",
    token,
    body,
  });
}

export function putActivity(
  token: string,
  studyId: string,
  visitId: string,
  activityId: string,
  body: ActivityInput,
) {
  return apiRequest<VisitActivity>(
    `${activitiesPath(studyId, visitId)}/${encodeURIComponent(activityId)}`,
    { method: "PUT", token, body },
  );
}