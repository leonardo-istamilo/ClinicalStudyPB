package br.edu.uepb.clinicalstudypb.candidate;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface CandidateCriterionResponseRepository extends JpaRepository<CandidateCriterionResponse, UUID> {

    @Query("select r from CandidateCriterionResponse r join fetch r.criterion c "
            + "where r.evaluation.id = :evaluationId order by c.type asc, c.displayOrder asc")
    List<CandidateCriterionResponse> findByEvaluationId(@Param("evaluationId") UUID evaluationId);
}
