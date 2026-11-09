package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

public record IncludedParticipantResponse(UUID id, UUID studyId, UUID candidateId, Instant includedAt) {

    static IncludedParticipantResponse from(IncludedParticipant participant) {
        return new IncludedParticipantResponse(participant.getId(), participant.getStudy().getId(),
                participant.getCandidate().getId(), participant.getIncludedAt());
    }
}
