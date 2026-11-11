package br.edu.uepb.clinicalstudypb.visit;

import java.time.Instant;
import java.util.UUID;

public record VisitActivityResponse(
        UUID id,
        UUID studyId,
        UUID visitId,
        String name,
        String description,
        Integer order,
        Instant createdAt) {

    public static VisitActivityResponse from(VisitActivity activity) {
        return new VisitActivityResponse(
                activity.getId(),
                activity.getStudy().getId(),
                activity.getPlannedVisit().getId(),
                activity.getName(),
                activity.getDescription() == null ? "" : activity.getDescription(),
                activity.getActivityOrder(),
                activity.getCreatedAt());
    }
}
