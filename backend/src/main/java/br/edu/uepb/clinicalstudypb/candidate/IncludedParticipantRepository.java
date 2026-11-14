package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface IncludedParticipantRepository extends JpaRepository<IncludedParticipant, UUID> {

    boolean existsByStudyIdAndCandidateId(UUID studyId, UUID candidateId);

    long countByStudyId(UUID studyId);

    java.util.Optional<IncludedParticipant> findByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByIdAndStudyId(UUID id, UUID studyId);

    List<IncludedParticipant> findByStudyIdOrderByIncludedAtAscIdAsc(UUID studyId);
}
