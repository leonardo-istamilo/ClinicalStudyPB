package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface VisitActivityRepository extends JpaRepository<VisitActivity, UUID> {

    List<VisitActivity> findByPlannedVisitIdOrderByActivityOrderAsc(UUID plannedVisitId);

    boolean existsByPlannedVisitIdAndActivityOrder(UUID plannedVisitId, Integer activityOrder);
}
