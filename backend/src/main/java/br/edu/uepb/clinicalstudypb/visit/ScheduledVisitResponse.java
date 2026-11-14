package br.edu.uepb.clinicalstudypb.visit;

import java.time.Instant;
import java.util.UUID;

public record ScheduledVisitResponse(
        UUID id, UUID studyId, UUID includedParticipantId, UUID plannedVisitId,
        String plannedVisitName, Instant scheduledAt, ScheduledVisitStatus status, Instant createdAt) {
    public static ScheduledVisitResponse from(ScheduledVisit visit) {
        return new ScheduledVisitResponse(visit.getId(), visit.getStudy().getId(),
                visit.getIncludedParticipant().getId(), visit.getPlannedVisit().getId(),
                visit.getPlannedVisit().getName(), visit.getScheduledAt(), visit.getStatus(), visit.getCreatedAt());
    }
}
