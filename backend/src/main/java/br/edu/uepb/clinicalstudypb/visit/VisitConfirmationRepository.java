package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VisitConfirmationRepository extends JpaRepository<VisitConfirmation, UUID> {
    @Query("select c from VisitConfirmation c join fetch c.scheduledVisit v join fetch v.study "
            + "join fetch v.includedParticipant join fetch c.confirmedBy "
            + "where v.study.id = :studyId order by c.confirmedAt desc, c.id desc")
    List<VisitConfirmation> findAllByStudyId(@Param("studyId") UUID studyId);

    boolean existsByScheduledVisitId(UUID scheduledVisitId);
    Optional<VisitConfirmation> findByScheduledVisitId(UUID scheduledVisitId);
    void deleteByScheduledVisitId(UUID scheduledVisitId);
}
