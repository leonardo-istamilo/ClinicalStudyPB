package br.edu.uepb.clinicalstudypb.visit;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VisitRescheduleRequestRepository extends JpaRepository<VisitRescheduleRequest, UUID> {

    boolean existsByScheduledVisitIdAndStatus(UUID scheduledVisitId, RescheduleRequestStatus status);

    @Query("select r from VisitRescheduleRequest r join fetch r.scheduledVisit v join fetch v.study "
            + "join fetch v.plannedVisit join fetch v.includedParticipant p join fetch p.candidate "
            + "where p.user.id = :userId order by r.requestedAt desc, r.id desc")
    List<VisitRescheduleRequest> findAllByParticipantUserId(@Param("userId") UUID userId);

    @Query("select r from VisitRescheduleRequest r join fetch r.scheduledVisit v join fetch v.study "
            + "join fetch v.plannedVisit join fetch v.includedParticipant p join fetch p.candidate "
            + "where v.study.id = :studyId order by r.requestedAt desc, r.id desc")
    List<VisitRescheduleRequest> findAllByStudyId(@Param("studyId") UUID studyId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from VisitRescheduleRequest r where r.id = :id and r.scheduledVisit.study.id = :studyId")
    Optional<VisitRescheduleRequest> findByIdAndStudyIdForUpdate(@Param("id") UUID id, @Param("studyId") UUID studyId);
}
