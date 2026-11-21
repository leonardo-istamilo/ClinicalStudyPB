import { apiRequest } from "../../../../../shared/api/apiClient";
import type { ResultInput, VisitEvaluationResult } from "../types";

// RF14. Registro (POST): somente PESQUISADOR. Consulta (GET): PESQUISADOR e COORDENADOR.
// Os resultados pertencem a um agendamento: não há lista geral do estudo, nem GET por id,
// nem alteração ou exclusão. O backend recusa (409) um segundo resultado para a mesma
// atividade no agendamento e só aceita visitas com situação REALIZADA.
function resultsPath(studyId: string, scheduledVisitId: string) {
  return `/api/studies/${encodeURIComponent(studyId)}/scheduled-visits/${encodeURIComponent(
    scheduledVisitId,
  )}/results`;
}

// Sem paginação, do registro mais recente para o mais antigo.
export function listResults(
  token: string,
  studyId: string,
  scheduledVisitId: string,
  signal?: AbortSignal,
) {
  return apiRequest<VisitEvaluationResult[]>(resultsPath(studyId, scheduledVisitId), {
    token,
    signal,
  });
}

export function postResult(
  token: string,
  studyId: string,
  scheduledVisitId: string,
  body: ResultInput,
) {
  return apiRequest<VisitEvaluationResult>(resultsPath(studyId, scheduledVisitId), {
    method: "POST",
    token,
    body,
  });
}