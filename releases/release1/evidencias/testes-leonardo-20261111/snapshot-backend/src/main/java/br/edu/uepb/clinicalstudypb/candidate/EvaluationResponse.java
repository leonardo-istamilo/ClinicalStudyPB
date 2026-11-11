package br.edu.uepb.clinicalstudypb.candidate;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record EvaluationResponse(
        UUID id,
        UUID candidateId,
        EligibilityResult result,
        Instant evaluatedAt,
        List<EvaluationAnswerResponse> answers) {

    static EvaluationResponse from(CandidateEvaluation evaluation, List<CandidateCriterionResponse> responses) {
        return new EvaluationResponse(evaluation.getId(), evaluation.getCandidate().getId(),
                evaluation.getResult(), evaluation.getEvaluatedAt(),
                responses.stream().map(EvaluationAnswerResponse::from).toList());
    }
}
