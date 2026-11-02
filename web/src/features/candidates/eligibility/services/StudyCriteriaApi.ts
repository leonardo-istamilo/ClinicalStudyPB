import { apiRequest } from "../../../../shared/api/apiClient";
import type { StudyCriterion } from "../types";

// GET existente na main: RF05 permite PESQUISADOR e COORDENADOR.
// Isto NÃO envia nem salva avaliação de candidato (RF09 ainda sem API).
export function listStudyCriteria(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<StudyCriterion[]>(
    `/api/studies/${encodeURIComponent(studyId)}/criteria`,
    { token, signal },
  );
}
