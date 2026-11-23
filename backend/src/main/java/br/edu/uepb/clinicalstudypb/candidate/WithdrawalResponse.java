package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

/** Retirada registrada: participante, estudo, data/hora, motivo e usuário que a registrou. */
public record WithdrawalResponse(
        UUID participantId, UUID studyId, Instant withdrawnAt, String reason, UUID registeredById,
        int cancelledVisits) {

    static WithdrawalResponse from(IncludedParticipant participant, int cancelledVisits) {
        return new WithdrawalResponse(participant.getId(), participant.getStudy().getId(),
                participant.getWithdrawnAt(), participant.getWithdrawalReason(),
                participant.getWithdrawnBy() == null ? null : participant.getWithdrawnBy().getId(),
                cancelledVisits);
    }
}
