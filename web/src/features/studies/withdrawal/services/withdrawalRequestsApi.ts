import { apiRequest } from "../../../../shared/api/apiClient";

export type WithdrawalRequestStatus = "PENDENTE" | "EFETIVADA" | "REJEITADA";
export type WithdrawalRequestDecision = "APROVAR" | "REJEITAR";

/** RF20: ParticipantWithdrawalRequestResponse do backend. */
export type WithdrawalRequestResponse = {
  id: string;
  studyId: string;
  participantId: string;
  participantCode: string;
  reason: string | null;
  status: WithdrawalRequestStatus;
  requestedAt: string;
  requestedById: string;
  processedAt: string | null;
  processedById: string | null;
  cancelledVisits: number | null;
};

const requestsPath = (studyId: string) =>
  `/api/studies/${encodeURIComponent(studyId)}/withdrawal-requests`;

export function listWithdrawalRequests(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<WithdrawalRequestResponse[]>(requestsPath(studyId), { token, signal });
}

export function processWithdrawalRequest(
  token: string,
  studyId: string,
  requestId: string,
  decision: WithdrawalRequestDecision,
) {
  return apiRequest<WithdrawalRequestResponse>(
    `${requestsPath(studyId)}/${encodeURIComponent(requestId)}/process`,
    { method: "PATCH", token, body: { decision } },
  );
}
