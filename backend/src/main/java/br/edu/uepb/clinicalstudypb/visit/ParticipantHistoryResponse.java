package br.edu.uepb.clinicalstudypb.visit;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ParticipantHistoryResponse(UUID participantId, UUID studyId, List<VisitEntry> visits) {
    public record VisitEntry(UUID scheduledVisitId, UUID plannedVisitId, String plannedVisitName,
            Instant scheduledAt, ScheduledVisitStatus status, List<VisitEvaluationResultResponse> results) {}
}
