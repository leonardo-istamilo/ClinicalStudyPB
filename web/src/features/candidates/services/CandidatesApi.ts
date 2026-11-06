import { apiRequest } from "../../../shared/api/apiClient";
import type { Candidate, CandidateInput } from "../types";

/** Response real do Spring Boot: sem e-mail, telefone ou studyTitle. */
export type CandidateApiResponse = Omit<Candidate, "studyTitle">;
export type CreateCandidatePayload = { code: string; name: string };

function root(studyId: string): string {
  return `/api/studies/${encodeURIComponent(studyId)}/candidates`;
}

export function listCandidatesByStudy(
  token: string,
  studyId: string,
  signal?: AbortSignal,
): Promise<CandidateApiResponse[]> {
  return apiRequest<CandidateApiResponse[]>(root(studyId), { token, signal });
}

export function getCandidateById(
  token: string,
  studyId: string,
  candidateId: string,
  signal?: AbortSignal,
): Promise<CandidateApiResponse> {
  return apiRequest<CandidateApiResponse>(
    `${root(studyId)}/${encodeURIComponent(candidateId)}`,
    { token, signal },
  );
}

export function postCandidate(
  token: string,
  studyId: string,
  payload: CreateCandidatePayload,
): Promise<CandidateApiResponse> {
  return apiRequest<CandidateApiResponse>(root(studyId), {
    method: "POST",
    token,
    body: payload,
  });
}

export function fromCandidateApi(
  response: CandidateApiResponse,
  studyTitle: string,
): Candidate {
  return { ...response, studyTitle };
}

export function toCandidatePayload(input: CandidateInput): CreateCandidatePayload {
  return {
    code: input.code.trim().toUpperCase(),
    name: input.name.trim().replace(/\s+/g, " "),
  };
}
