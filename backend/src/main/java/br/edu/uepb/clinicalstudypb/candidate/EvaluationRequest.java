package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record EvaluationRequest(
        @NotEmpty(message = "Informe as respostas para os critérios do estudo")
        List<@Valid EvaluationAnswerRequest> answers) {
}
