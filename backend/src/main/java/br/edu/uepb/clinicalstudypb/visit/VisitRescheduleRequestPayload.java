package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

@Schema(description = "Solicitação de reagendamento de visita pelo participante (RF19).")
public record VisitRescheduleRequestPayload(
        @NotNull(message = "Nova data e hora propostas são obrigatórias")
        @Future(message = "A data proposta deve ser futura")
        @Schema(description = "Nova data e hora propostas em UTC (ISO 8601)", example = "2026-12-18T14:00:00Z")
        Instant proposedAt,
        @Size(max = 500, message = "Motivo deve ter no máximo 500 caracteres")
        @Schema(description = "Justificativa opcional do participante", example = "Conflito com compromisso médico externo.")
        String reason) {
}
