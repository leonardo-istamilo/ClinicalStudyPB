import { apiRequest } from "../../../../../shared/api/apiClient";

// RF19: contratos de VisitConfirmationResponse e VisitRescheduleRequestResponse.
export type VisitConfirmationResponse = {
  id: string;
  scheduledVisitId: string;
  studyId: string;
  participantId: string;
  note: string | null;
  confirmedAt: string;
  confirmedById: string;
};

export type RescheduleRequestStatus = "PENDENTE" | "APROVADA" | "REJEITADA";
export type RescheduleDecision = "APROVAR" | "REJEITAR";
export type RescheduleRequestResponse = {
  id: string;
  studyId: string;
  scheduledVisitId: string;
  participantId: string;
  participantCode: string;
  plannedVisitName: string;
  currentScheduledAt: string;
  proposedAt: string;
  reason: string | null;
  status: RescheduleRequestStatus;
  requestedAt: string;
  requestedById: string;
  processedAt: string | null;
  processedById: string | null;
  decisionNote: string | null;
};

const studyPath = (studyId: string) => `/api/studies/${encodeURIComponent(studyId)}`;

export function listVisitConfirmations(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<VisitConfirmationResponse[]>(`${studyPath(studyId)}/visit-confirmations`, { token, signal });
}

export function listRescheduleRequests(token: string, studyId: string, signal?: AbortSignal) {
  return apiRequest<RescheduleRequestResponse[]>(`${studyPath(studyId)}/reschedule-requests`, { token, signal });
}

export function processRescheduleRequest(
  token: string, studyId: string, requestId: string, decision: RescheduleDecision, decisionNote: string,
) {
  return apiRequest<RescheduleRequestResponse>(
    `${studyPath(studyId)}/reschedule-requests/${encodeURIComponent(requestId)}/process`,
    { method: "PATCH", token, body: { decision, decisionNote: decisionNote.trim() || null } },
  );
}
