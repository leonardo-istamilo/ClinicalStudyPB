package br.edu.uepb.clinicalstudypb.candidate;

import java.util.UUID;

public record EvaluationAnswerResponse(
        UUID criterionId,
        String criterionDescription,
        CriterionAnswer answer) {

    static EvaluationAnswerResponse from(CandidateCriterionResponse response) {
        return new EvaluationAnswerResponse(response.getCriterion().getId(),
                response.getCriterion().getDescription(), response.getAnswer());
    }
}
