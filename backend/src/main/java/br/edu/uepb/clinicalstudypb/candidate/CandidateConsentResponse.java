package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

public record CandidateConsentResponse(UUID id, UUID studyId, UUID candidateId, Instant acceptedAt) {

    static CandidateConsentResponse from(CandidateConsent consent) {
        Candidate candidate = consent.getCandidate();
        return new CandidateConsentResponse(consent.getId(), candidate.getStudy().getId(),
                candidate.getId(), consent.getAcceptedAt());
    }
}
