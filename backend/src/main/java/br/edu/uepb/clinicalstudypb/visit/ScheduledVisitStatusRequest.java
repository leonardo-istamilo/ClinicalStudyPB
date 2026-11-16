package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

public record ScheduledVisitStatusRequest(
        @NotNull(message = "Nova situação é obrigatória")
        @Schema(example = "REALIZADA") ScheduledVisitStatus status) {
}
