package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

public record CandidateResponse(
        UUID id,
        UUID studyId,
        String code,
        String name,
        CandidateStatus status,
        Instant createdAt) {

    public static CandidateResponse from(Candidate c) {
        return new CandidateResponse(c.getId(), c.getStudy().getId(), c.getCode(), c.getName(),
                c.getStatus(), c.getCreatedAt());
    }
}
