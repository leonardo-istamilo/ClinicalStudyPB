package br.edu.uepb.clinicalstudypb.visit;

import java.time.Instant;
import java.util.UUID;

public record VisitStatusHistoryResponse(UUID id, ScheduledVisitStatus previousStatus,
        ScheduledVisitStatus newStatus, UUID changedById, String changedByName, Instant changedAt) {
    public static VisitStatusHistoryResponse from(VisitStatusHistory history) {
        return new VisitStatusHistoryResponse(history.getId(), history.getPreviousStatus(),
                history.getNewStatus(), history.getChangedBy().getId(),
                history.getChangedBy().getName(), history.getChangedAt());
    }
}
