package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CandidateRepository extends JpaRepository<Candidate, UUID> {

    List<Candidate> findByStudyIdOrderByCodeAsc(UUID studyId);

    Optional<Candidate> findByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByStudyIdAndCode(UUID studyId, String code);
}
