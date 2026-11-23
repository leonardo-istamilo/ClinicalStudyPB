package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

/**
 * Participante incluído no estudo. {@code userId} é o usuário PARTICIPANTE vinculado (RF17) e
 * {@code withdrawnAt} é a data da retirada (RF16); ambos são nulos quando não se aplicam.
 */
public record IncludedParticipantResponse(UUID id, UUID studyId, UUID candidateId, Instant includedAt,
                                          UUID userId, Instant withdrawnAt) {

    public IncludedParticipantResponse(UUID id, UUID studyId, UUID candidateId, Instant includedAt) {
        this(id, studyId, candidateId, includedAt, null, null);
    }

    static IncludedParticipantResponse from(IncludedParticipant participant) {
        return new IncludedParticipantResponse(participant.getId(), participant.getStudy().getId(),
                participant.getCandidate().getId(), participant.getIncludedAt(),
                participant.getUser() == null ? null : participant.getUser().getId(),
                participant.getWithdrawnAt());
    }
}
