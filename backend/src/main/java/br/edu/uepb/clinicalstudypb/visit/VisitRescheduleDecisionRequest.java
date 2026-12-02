package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Decisão do coordenador sobre solicitação de reagendamento (RF19).")
public record VisitRescheduleDecisionRequest(
        @NotNull(message = "Decisão é obrigatória")
        @Schema(description = "Decisão sobre o pedido", example = "APROVAR")
        Decision decision,
        @Size(max = 500, message = "Observação da decisão deve ter no máximo 500 caracteres")
        @Schema(description = "Observação opcional do coordenador")
        String decisionNote) {

    public enum Decision {
        APROVAR,
        REJEITAR
    }
}
