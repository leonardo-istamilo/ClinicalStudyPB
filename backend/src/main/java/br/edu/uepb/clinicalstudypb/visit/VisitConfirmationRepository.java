package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface VisitConfirmationRepository extends JpaRepository<VisitConfirmation, UUID> {
    boolean existsByScheduledVisitId(UUID scheduledVisitId);
    Optional<VisitConfirmation> findByScheduledVisitId(UUID scheduledVisitId);
    void deleteByScheduledVisitId(UUID scheduledVisitId);
}
