import { apiRequest } from "../../../../shared/api/apiClient";

// RF09 — contrato real do Spring Boot (EvaluationRequest / EvaluationResponse).
export type EvaluationAnswer = "ATENDE" | "NAO_ATENDE" | "PENDENTE";
export type EligibilityResult = "ELEGIVEL" | "INELEGIVEL" | "PENDENTE";

export type EvaluationAnswerRequest = {
  criterionId: string;
  answer: EvaluationAnswer;
};
export type EvaluationRequest = {
  answers: EvaluationAnswerRequest[];
};
export type EvaluationAnswerResponse = EvaluationAnswerRequest & {
  criterionDescription: string;
};
export type EvaluationResponse = {
  id: string;
  candidateId: string;
  result: EligibilityResult;
  evaluatedAt: string;
  answers: EvaluationAnswerResponse[];
};

function base(studyId: string, candidateId: string) {
  return `/api/studies/${encodeURIComponent(studyId)}/candidates/${encodeURIComponent(candidateId)}/evaluations`;
}

export function createEligibilityEvaluation(
  token: string,
  studyId: string,
  candidateId: string,
  request: EvaluationRequest,
): Promise<EvaluationResponse> {
  return apiRequest<EvaluationResponse>(base(studyId, candidateId), {
    method: "POST",
    token,
    body: request,
  });
}

export function listEligibilityEvaluations(
  token: string,
  studyId: string,
  candidateId: string,
  signal?: AbortSignal,
): Promise<EvaluationResponse[]> {
  return apiRequest<EvaluationResponse[]>(base(studyId, candidateId), {
    token,
    signal,
  });
}

export function getEligibilityEvaluation(
  token: string,
  studyId: string,
  candidateId: string,
  evaluationId: string,
  signal?: AbortSignal,
): Promise<EvaluationResponse> {
  return apiRequest<EvaluationResponse>(
    `${base(studyId, candidateId)}/${encodeURIComponent(evaluationId)}`,
    { token, signal },
  );
}
