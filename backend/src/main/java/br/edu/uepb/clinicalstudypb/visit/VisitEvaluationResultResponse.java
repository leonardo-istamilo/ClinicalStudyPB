package br.edu.uepb.clinicalstudypb.visit;

import java.time.Instant;
import java.util.UUID;

public record VisitEvaluationResultResponse(UUID id, UUID scheduledVisitId, UUID visitActivityId,
        String activityName, UUID plannedVisitId, String resultValue, String notes, Instant recordedAt) {
    public static VisitEvaluationResultResponse from(VisitEvaluationResult result) {
        return new VisitEvaluationResultResponse(result.getId(), result.getScheduledVisit().getId(),
                result.getVisitActivity().getId(), result.getVisitActivity().getName(),
                result.getPlannedVisit().getId(), result.getResultValue(),
                result.getNotes() == null ? "" : result.getNotes(), result.getRecordedAt());
    }
}
