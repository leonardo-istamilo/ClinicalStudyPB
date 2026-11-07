package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record EvaluationAnswerRequest(
        @NotNull(message = "Critério é obrigatório")
        UUID criterionId,

        @NotNull(message = "Resposta é obrigatória")
        CriterionAnswer answer) {
}
