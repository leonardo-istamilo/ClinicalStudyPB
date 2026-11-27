package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

public record ParticipantWithdrawalRequestResponse(UUID id, UUID studyId, UUID participantId,
        String participantCode, String reason, WithdrawalRequestStatus status, Instant requestedAt,
        UUID requestedById, Instant processedAt, UUID processedById, Integer cancelledVisits) {
    static ParticipantWithdrawalRequestResponse from(ParticipantWithdrawalRequest request, Integer cancelledVisits) {
        return new ParticipantWithdrawalRequestResponse(request.getId(), request.getParticipant().getStudy().getId(),
                request.getParticipant().getId(), request.getParticipant().getCandidate().getCode(), request.getReason(),
                request.getStatus(), request.getRequestedAt(), request.getRequestedBy().getId(), request.getProcessedAt(),
                request.getProcessedBy() == null ? null : request.getProcessedBy().getId(), cancelledVisits);
    }
}
