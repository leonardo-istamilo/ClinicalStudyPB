import { apiRequest } from "../../../../shared/api/apiClient";
import { ApiHttpError } from "../../../../shared/api/apiErrors";

/** Resposta do backend RF10. O POST pode omitir o body para registrar ACEITO por padrão. */
export type CandidateConsentResponse = {
  id: string;
  studyId: string;
  candidateId: string;
  decision: "ACEITO" | "RECUSADO";
  acceptedAt: string;
  registeredById: string | null;
  note: string | null;
};

function consentPath(studyId: string, candidateId: string): string {
  return `/api/studies/${encodeURIComponent(studyId)}/candidates/${encodeURIComponent(candidateId)}/consent`;
}

export function getCandidateConsent(
  token: string,
  studyId: string,
  candidateId: string,
  signal?: AbortSignal,
): Promise<CandidateConsentResponse> {
  return apiRequest<CandidateConsentResponse>(consentPath(studyId, candidateId), {
    token,
    signal,
  });
}

/** Use somente para candidatos já encontrados na RF08: 404 pode significar ausência de aceite. */
export async function findCandidateConsent(
  token: string,
  studyId: string,
  candidateId: string,
  signal?: AbortSignal,
): Promise<CandidateConsentResponse | null> {
  try {
    return await getCandidateConsent(token, studyId, candidateId, signal);
  } catch (error) {
    if (error instanceof ApiHttpError && error.status === 404) return null;
    throw error;
  }
}

export function registerCandidateConsent(
  token: string,
  studyId: string,
  candidateId: string,
): Promise<CandidateConsentResponse> {
  return apiRequest<CandidateConsentResponse>(consentPath(studyId, candidateId), {
    method: "POST",
    token,
  });
}
