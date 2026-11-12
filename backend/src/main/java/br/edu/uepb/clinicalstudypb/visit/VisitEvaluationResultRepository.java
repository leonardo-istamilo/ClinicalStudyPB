package br.edu.uepb.clinicalstudypb.visit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Consultas de persistencia para o futuro service REST de resultados (RF14). */
public interface VisitEvaluationResultRepository extends JpaRepository<VisitEvaluationResult, UUID> {

    List<VisitEvaluationResult> findByScheduledVisitIdOrderByRecordedAtDescIdDesc(UUID scheduledVisitId);

    Optional<VisitEvaluationResult> findByScheduledVisitIdAndVisitActivityId(UUID scheduledVisitId, UUID visitActivityId);

    boolean existsByScheduledVisitIdAndVisitActivityId(UUID scheduledVisitId, UUID visitActivityId);
}
