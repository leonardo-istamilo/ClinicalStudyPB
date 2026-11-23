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

    /**
     * Visitas do participante em determinada situação, bloqueadas para alteração. Usado na retirada
     * (RF16) para cancelar as visitas ainda AGENDADA sem disputar com mudanças de situação concorrentes.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ScheduledVisit v where v.includedParticipant.id = :participantId "
            + "and v.study.id = :studyId and v.status = :status order by v.scheduledAt asc, v.id asc")
    List<ScheduledVisit> findByParticipantAndStatusForUpdate(@Param("participantId") UUID participantId,
            @Param("studyId") UUID studyId, @Param("status") ScheduledVisitStatus status);

    /** Todas as visitas do usuário PARTICIPANTE autenticado (RF18), com estudo e visita prevista. */
    @Query("select v from ScheduledVisit v join fetch v.study join fetch v.plannedVisit "
            + "where v.includedParticipant.user.id = :userId order by v.scheduledAt asc, v.id asc")
    List<ScheduledVisit> findAllByParticipantUserId(@Param("userId") UUID userId);

    List<ScheduledVisit> findByIncludedParticipantIdOrderByScheduledAtAscIdAsc(UUID includedParticipantId);

    boolean existsByIncludedParticipantIdAndPlannedVisitId(UUID includedParticipantId, UUID plannedVisitId);

    boolean existsByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByIncludedParticipantIdAndPlannedVisitIdAndIdNot(
            UUID includedParticipantId, UUID plannedVisitId, UUID id);

    List<ScheduledVisit> findByIncludedParticipantIdAndStudyIdOrderByScheduledAtAscIdAsc(
            UUID includedParticipantId, UUID studyId);
}
