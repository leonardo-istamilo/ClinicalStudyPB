package br.edu.uepb.clinicalstudypb.visit;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PlannedVisitResponse(
        UUID id,
        UUID studyId,
        String name,
        Integer order,
        Integer day,
        String description,
        Integer windowBeforeDays,
        Integer windowAfterDays,
        Instant createdAt,
        List<VisitActivityResponse> activities) {

    public static PlannedVisitResponse from(PlannedVisit visit, List<VisitActivityResponse> activities) {
        return new PlannedVisitResponse(
                visit.getId(),
                visit.getStudy().getId(),
                visit.getName(),
                visit.getVisitOrder(),
                visit.getRelativeDay(),
                visit.getDescription() == null ? "" : visit.getDescription(),
                visit.getWindowBeforeDays(),
                visit.getWindowAfterDays(),
                visit.getCreatedAt(),
                activities);
    }
}
