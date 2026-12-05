import { apiRequest } from "../../../shared/api/apiClient";
import type { StudyRecruitmentReport } from "../types";

// RF22. Leitura: PESQUISADOR, COORDENADOR e ADMIN. O backend consolida os dados persistidos do estudo
// (candidatos, elegibilidade, consentimentos, inclusões, retiradas e visitas) numa única resposta e
// restringe o acesso aos estudos autorizados. Não há parâmetros de consulta nem paginação.
export function getStudyReport(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<StudyRecruitmentReport>(
    `/api/studies/${encodeURIComponent(studyId)}/reports/recruitment-follow-up`,
    { token, signal },
  );
}