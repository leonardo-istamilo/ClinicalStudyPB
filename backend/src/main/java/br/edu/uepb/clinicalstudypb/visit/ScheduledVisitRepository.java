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

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ScheduledVisit v where v.id = :id and v.study.id = :studyId")
    Optional<ScheduledVisit> findByIdAndStudyIdForUpdate(@Param("id") UUID id, @Param("studyId") UUID studyId);

    List<ScheduledVisit> findByStudyIdOrderByScheduledAtAscIdAsc(UUID studyId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select v from ScheduledVisit v where v.includedParticipant.id = :participantId "
            + "and v.study.id = :studyId and v.status = :status order by v.scheduledAt asc, v.id asc")
    List<ScheduledVisit> findByParticipantAndStatusForUpdate(@Param("participantId") UUID participantId,
            @Param("studyId") UUID studyId, @Param("status") ScheduledVisitStatus status);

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

    @Query("select v.status as status, count(v) as total from ScheduledVisit v where v.study.id = :studyId group by v.status")
    List<VisitStatusCount> countByStudyIdGroupByStatus(@Param("studyId") UUID studyId);

    interface VisitStatusCount {
        ScheduledVisitStatus getStatus();
        long getTotal();
    }
}
