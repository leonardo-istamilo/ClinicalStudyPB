package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlannedVisitRepository extends JpaRepository<PlannedVisit, UUID> {

    List<PlannedVisit> findByStudyIdOrderByVisitOrderAsc(UUID studyId);

    Optional<PlannedVisit> findByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByStudyIdAndVisitOrder(UUID studyId, Integer visitOrder);
}
