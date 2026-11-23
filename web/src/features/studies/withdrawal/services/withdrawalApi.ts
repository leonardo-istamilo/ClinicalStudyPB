import { apiRequest } from "../../../../shared/api/apiClient";

/** Resposta do backend ao registrar a retirada (WithdrawalResponse). */
export type WithdrawalResponse = {
  participantId: string;
  studyId: string;
  withdrawnAt: string;
  reason: string | null;
  registeredById: string | null;
  cancelledVisits: number;
};

// RF16 / Task #3854. Somente COORDENADOR registra. A data/hora e o responsável são definidos pelo
// servidor; a retirada é única e definitiva (409 se já retirado) e cancela as visitas AGENDADA.
// A consulta da situação vem em GET .../included-participants (campo withdrawnAt).
export function postWithdrawal(token: string, studyId: string, participantId: string) {
  return apiRequest<WithdrawalResponse>(
    `/api/studies/${encodeURIComponent(studyId)}/included-participants/${encodeURIComponent(participantId)}/withdrawal`,
    { method: "POST", token },
  );
}
