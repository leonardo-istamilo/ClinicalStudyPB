package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlannedVisitRepository extends JpaRepository<PlannedVisit, UUID> {

    List<PlannedVisit> findByStudyIdOrderByVisitOrderAsc(UUID studyId);

    Optional<PlannedVisit> findByIdAndStudyId(UUID id, UUID studyId);

    boolean existsByStudyIdAndVisitOrder(UUID studyId, Integer visitOrder);

    boolean existsByStudyIdAndVisitOrderAndIdNot(UUID studyId, Integer visitOrder, UUID id);

    @Query("select coalesce(max(v.visitOrder), 0) from PlannedVisit v where v.study.id = :studyId")
    Integer findMaxOrder(@Param("studyId") UUID studyId);
}
