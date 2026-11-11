package br.edu.uepb.clinicalstudypb.criteria;

import java.time.Instant;
import java.util.UUID;

public record CriterionResponse(
        UUID id,
        UUID studyId,
        CriterionType type,
        String description,
        Integer order,
        Instant createdAt) {

    public static CriterionResponse from(StudyCriterion c) {
        return new CriterionResponse(c.getId(), c.getStudy().getId(), c.getType(),
                c.getDescription(), c.getDisplayOrder(), c.getCreatedAt());
    }
}
