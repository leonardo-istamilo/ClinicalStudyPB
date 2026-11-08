package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CandidateConsentRepository extends JpaRepository<CandidateConsent, UUID> {

    boolean existsByCandidateId(UUID candidateId);
}
