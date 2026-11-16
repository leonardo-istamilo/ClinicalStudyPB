package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

@Schema(description = "Dados para agendar uma visita prevista para um participante incluído (RF12).")
public record ScheduledVisitRequest(
        @NotNull(message = "Participante incluído é obrigatório")
        @Schema(description = "Identificador do participante incluído no estudo (RF11)")
        UUID includedParticipantId,

        @NotNull(message = "Visita prevista é obrigatória")
        @Schema(description = "Identificador da visita prevista do protocolo (RF06) do mesmo estudo")
        UUID plannedVisitId,

        @NotNull(message = "Data e hora do agendamento são obrigatórias")
        @Future(message = "Data e hora do agendamento devem ser futuras")
        @Schema(description = "Data e hora do agendamento, em UTC (ISO 8601)", example = "2026-12-10T13:30:00Z")
        Instant scheduledAt) {
}
