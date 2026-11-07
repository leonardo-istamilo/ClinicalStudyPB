import { apiRequest } from "../../../../shared/api/apiClient";
import type { Criterion, CriterionInput } from "../types";

// RF05. Escrita (POST/PUT): somente PESQUISADOR. Leitura (GET): PESQUISADOR e COORDENADOR.
// Não há GET por id nem DELETE: a edição localiza o critério na lista do estudo.
function basePath(studyId: string) {
  return `/api/studies/${encodeURIComponent(studyId)}/criteria`;
}

// Lista sem paginação, já ordenada pelo backend (inclusão antes de exclusão, depois pela ordem).
export function listCriteria(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<Criterion[]>(basePath(studyId), { token, signal });
}

export function postCriterion(token: string, studyId: string, body: CriterionInput) {
  return apiRequest<Criterion>(basePath(studyId), { method: "POST", token, body });
}

export function putCriterion(
  token: string,
  studyId: string,
  criterionId: string,
  body: CriterionInput,
) {
  return apiRequest<Criterion>(`${basePath(studyId)}/${encodeURIComponent(criterionId)}`, {
    method: "PUT",
    token,
    body,
  });
}