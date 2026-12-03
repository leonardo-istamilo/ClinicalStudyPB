package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CandidateRepository extends JpaRepository<Candidate, UUID> {

    List<Candidate> findByStudyIdOrderByCodeAsc(UUID studyId);

    Optional<Candidate> findByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByStudyIdAndCode(UUID studyId, String code);

    @Query("select c.status as status, count(c) as total from Candidate c where c.study.id = :studyId group by c.status")
    List<CandidateStatusCount> countByStudyIdGroupByStatus(@Param("studyId") UUID studyId);

    interface CandidateStatusCount {
        CandidateStatus getStatus();
        long getTotal();
    }
}
