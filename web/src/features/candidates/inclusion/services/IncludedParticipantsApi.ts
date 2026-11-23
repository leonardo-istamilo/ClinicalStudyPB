import { apiRequest } from "../../../../shared/api/apiClient";

/** RF11 — resposta confirmada pelo backend; não altera CandidateStatus. */
export type IncludedParticipantResponse = {
  id: string;
  studyId: string;
  candidateId: string;
  includedAt: string;
  /** RF17: usuário PARTICIPANTE vinculado; nulo quando não há vínculo. */
  userId?: string | null;
  /** RF16: data/hora da retirada; nulo enquanto o participante está ativo. */
  withdrawnAt?: string | null;
};

function studyPath(studyId: string): string {
  return `/api/studies/${encodeURIComponent(studyId)}`;
}

/** GET por estudo (não existe GET global nem GET de inclusão por candidato). */
export function listIncludedParticipants(
  token: string,
  studyId: string,
  signal?: AbortSignal,
): Promise<IncludedParticipantResponse[]> {
  return apiRequest<IncludedParticipantResponse[]>(
    `${studyPath(studyId)}/included-participants`,
    { token, signal },
  );
}

/** Inclusão transacional: o servidor revalida avaliação, aceite e vagas. */
export function includeCandidate(
  token: string,
  studyId: string,
  candidateId: string,
): Promise<IncludedParticipantResponse> {
  return apiRequest<IncludedParticipantResponse>(
    `${studyPath(studyId)}/candidates/${encodeURIComponent(candidateId)}/inclusion`,
    { method: "POST", token },
  );
}
