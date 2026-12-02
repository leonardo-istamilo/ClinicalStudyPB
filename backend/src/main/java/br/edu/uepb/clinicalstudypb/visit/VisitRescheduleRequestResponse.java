package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;
import java.util.UUID;

@Schema(description = "Detalhes da solicitação de reagendamento de visita (RF19).")
public record VisitRescheduleRequestResponse(
        UUID id,
        UUID studyId,
        UUID scheduledVisitId,
        UUID participantId,
        String participantCode,
        String plannedVisitName,
        Instant currentScheduledAt,
        Instant proposedAt,
        String reason,
        RescheduleRequestStatus status,
        Instant requestedAt,
        UUID requestedById,
        Instant processedAt,
        UUID processedById,
        String decisionNote) {

    public static VisitRescheduleRequestResponse from(VisitRescheduleRequest req) {
        ScheduledVisit visit = req.getScheduledVisit();
        return new VisitRescheduleRequestResponse(
                req.getId(),
                visit.getStudy().getId(),
                visit.getId(),
                visit.getIncludedParticipant().getId(),
                visit.getIncludedParticipant().getCandidate().getCode(),
                visit.getPlannedVisit().getName(),
                visit.getScheduledAt(),
                req.getProposedAt(),
                req.getReason(),
                req.getStatus(),
                req.getRequestedAt(),
                req.getRequestedBy().getId(),
                req.getProcessedAt(),
                req.getProcessedBy() == null ? null : req.getProcessedBy().getId(),
                req.getDecisionNote());
    }
}
