package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;

@Schema(description = "Dados opcionais para confirmação de presença na visita (RF19).")
public record VisitConfirmationRequest(
        @Size(max = 500, message = "Observação deve ter no máximo 500 caracteres")
        @Schema(description = "Observação opcional do participante", example = "Confirmado comparecimento no horário previsto.")
        String note) {
}
