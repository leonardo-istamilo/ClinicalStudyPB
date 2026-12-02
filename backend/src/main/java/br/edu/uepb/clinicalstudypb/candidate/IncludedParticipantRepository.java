package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IncludedParticipantRepository extends JpaRepository<IncludedParticipant, UUID> {

    boolean existsByStudyIdAndCandidateId(UUID studyId, UUID candidateId);

    long countByStudyId(UUID studyId);

    @Query("select count(p) from IncludedParticipant p where p.study.id = :studyId and p.withdrawnAt is null")
    long countActiveByStudyId(@Param("studyId") UUID studyId);

    @Query("select count(p) from IncludedParticipant p where p.study.id = :studyId and p.withdrawnAt is not null")
    long countWithdrawnByStudyId(@Param("studyId") UUID studyId);

    Optional<IncludedParticipant> findByIdAndStudyId(UUID id, UUID studyId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from IncludedParticipant p where p.id = :id and p.study.id = :studyId")
    Optional<IncludedParticipant> findByIdAndStudyIdForUpdate(@Param("id") UUID id, @Param("studyId") UUID studyId);

    boolean existsByIdAndStudyId(UUID id, UUID studyId);

    List<IncludedParticipant> findByStudyIdOrderByIncludedAtAscIdAsc(UUID studyId);

    @EntityGraph(attributePaths = {"study", "candidate", "user"})
    Optional<IncludedParticipant> findByStudyIdAndUserId(UUID studyId, UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from IncludedParticipant p where p.study.id = :studyId and p.user.id = :userId")
    Optional<IncludedParticipant> findByStudyIdAndUserIdForUpdate(@Param("studyId") UUID studyId,
            @Param("userId") UUID userId);

    boolean existsByStudyIdAndUserId(UUID studyId, UUID userId);

    @EntityGraph(attributePaths = "study")
    List<IncludedParticipant> findByUserIdOrderByIncludedAtDescIdDesc(UUID userId);
}
