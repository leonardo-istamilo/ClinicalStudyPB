package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

@Schema(description = "Dados para agendar uma visita prevista para um participante incluído.")
public record ScheduledVisitRequest(
        @NotNull(message = "Participante incluído é obrigatório")
        @Schema(example = "b8f5a7a1-1a8b-4f88-8c21-1eac7b9b9f11")
        UUID includedParticipantId,
        @NotNull(message = "Visita prevista é obrigatória")
        UUID plannedVisitId,
        @NotNull(message = "Data e hora do agendamento são obrigatórias")
        @Schema(example = "2026-12-10T13:30:00Z")
        Instant scheduledAt) {
}
