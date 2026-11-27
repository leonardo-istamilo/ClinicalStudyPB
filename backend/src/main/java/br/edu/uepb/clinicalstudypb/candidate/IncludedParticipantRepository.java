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

    Optional<IncludedParticipant> findByIdAndStudyId(UUID id, UUID studyId);

    /**
     * Bloqueio pessimista do participante: serializa vínculo de usuário, retirada e agendamentos
     * concorrentes do mesmo participante (RF16/RF17).
     */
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

    /** Um usuário só pode estar vinculado uma vez em cada estudo (RF17). */
    boolean existsByStudyIdAndUserId(UUID studyId, UUID userId);

    /** Inclusões do usuário autenticado, da mais recente para a mais antiga; o estudo vem na mesma consulta. */
    @EntityGraph(attributePaths = "study")
    List<IncludedParticipant> findByUserIdOrderByIncludedAtDescIdDesc(UUID userId);
}
