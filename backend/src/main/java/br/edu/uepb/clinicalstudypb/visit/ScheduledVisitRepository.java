package br.edu.uepb.clinicalstudypb.visit;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Consultas de persistencia para os services REST do RF12/RF13. */
public interface ScheduledVisitRepository extends JpaRepository<ScheduledVisit, UUID> {

    Optional<ScheduledVisit> findByIdAndStudyId(UUID id, UUID studyId);

    /** Bloqueio pessimista para serializar reagendamentos e mudanças de situação do mesmo agendamento. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ScheduledVisit v where v.id = :id and v.study.id = :studyId")
    Optional<ScheduledVisit> findByIdAndStudyIdForUpdate(@Param("id") UUID id, @Param("studyId") UUID studyId);

    List<ScheduledVisit> findByStudyIdOrderByScheduledAtAscIdAsc(UUID studyId);

    List<ScheduledVisit> findByIncludedParticipantIdOrderByScheduledAtAscIdAsc(UUID includedParticipantId);

    boolean existsByIncludedParticipantIdAndPlannedVisitId(UUID includedParticipantId, UUID plannedVisitId);

    boolean existsByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
            UUID includedParticipantId, UUID plannedVisitId, UUID id);

    List<ScheduledVisit> findByIncludedParticipantIdAndStudyIdOrderByScheduledAtAscIdAsc(
            UUID includedParticipantId, UUID studyId);
}
