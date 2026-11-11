package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VisitActivityRepository extends JpaRepository<VisitActivity, UUID> {

    List<VisitActivity> findByPlannedVisitIdOrderByActivityOrderAsc(UUID plannedVisitId);

    List<VisitActivity> findByPlannedVisitIdOrderByActivityOrderAscIdAsc(UUID plannedVisitId);

    Optional<VisitActivity> findByIdAndStudyIdAndPlannedVisitId(UUID id, UUID studyId, UUID plannedVisitId);

    boolean existsByPlannedVisitIdAndActivityOrder(UUID plannedVisitId, Integer activityOrder);

    boolean existsByPlannedVisitIdAndActivityOrderAndIdNot(UUID plannedVisitId, Integer activityOrder, UUID id);

    @Query("select coalesce(max(a.activityOrder), 0) from VisitActivity a where a.plannedVisit.id = :visitId")
    Integer findMaxOrderByVisitId(@Param("visitId") UUID visitId);
}
