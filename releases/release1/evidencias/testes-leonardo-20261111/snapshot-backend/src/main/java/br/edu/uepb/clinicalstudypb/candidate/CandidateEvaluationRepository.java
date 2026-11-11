package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CandidateEvaluationRepository extends JpaRepository<CandidateEvaluation, UUID> {

    List<CandidateEvaluation> findByCandidateIdOrderByEvaluatedAtDesc(UUID candidateId);

    Optional<CandidateEvaluation> findByIdAndCandidateId(UUID id, UUID candidateId);

    Optional<CandidateEvaluation> findFirstByCandidateIdOrderByEvaluatedAtDescIdDesc(UUID candidateId);
}
