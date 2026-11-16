package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface VisitStatusHistoryRepository extends JpaRepository<VisitStatusHistory, UUID> {
    List<VisitStatusHistory> findByScheduledVisitIdOrderByChangedAtAscIdAsc(UUID scheduledVisitId);
}
