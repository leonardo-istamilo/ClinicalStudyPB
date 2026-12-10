import { apiRequest } from "../../../shared/api/apiClient";
import type { StudyIndicators } from "../types";

// RF21. Leitura: PESQUISADOR, COORDENADOR e ADMIN. O backend devolve os totais agregados de
// candidatos, participantes incluídos e visitas por situação e restringe o acesso aos estudos
// vinculados ao usuário (403 sem vínculo, 404 estudo inexistente). Não há parâmetros de consulta.
export function getStudyIndicators(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<StudyIndicators>(`/api/studies/${encodeURIComponent(studyId)}/indicators`, {
    token,
    signal,
  });
}