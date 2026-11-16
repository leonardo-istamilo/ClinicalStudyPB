package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

@Schema(description = "Resultado fictício de uma atividade realizada durante uma visita.")
public record VisitEvaluationResultRequest(
        @jakarta.validation.constraints.NotNull(message = "Atividade prevista é obrigatória") UUID visitActivityId,
        @NotBlank(message = "Resultado é obrigatório")
        @Size(max = 1000, message = "Resultado deve ter no máximo 1000 caracteres")
        @Schema(example = "Pressão arterial fictícia: 120/80") String resultValue,
        @Size(max = 1000, message = "Observações devem ter no máximo 1000 caracteres")
        String notes) {
}
