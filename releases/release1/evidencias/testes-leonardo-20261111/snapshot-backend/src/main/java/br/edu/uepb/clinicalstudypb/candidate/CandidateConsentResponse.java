package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.UUID;

public record CandidateConsentResponse(
        UUID id,
        UUID studyId,
        UUID candidateId,
        ConsentDecision decision,
        Instant acceptedAt,
        UUID registeredById,
        String note) {

    static CandidateConsentResponse from(CandidateConsent consent) {
        Candidate candidate = consent.getCandidate();
        return new CandidateConsentResponse(consent.getId(), candidate.getStudy().getId(),
                candidate.getId(), consent.getDecision(), consent.getAcceptedAt(),
                consent.getRegisteredBy() == null ? null : consent.getRegisteredBy().getId(), consent.getNote());
    }
}
