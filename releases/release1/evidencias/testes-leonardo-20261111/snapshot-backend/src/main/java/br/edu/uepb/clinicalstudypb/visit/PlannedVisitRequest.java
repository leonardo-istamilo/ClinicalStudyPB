package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Dados de uma visita prevista do protocolo; não representa agendamento de participante.")
public record PlannedVisitRequest(
        @NotBlank(message = "Nome da visita é obrigatório")
        @Size(max = 100, message = "Nome da visita deve ter no máximo 100 caracteres")
        @Schema(description = "Nome da visita prevista", example = "Avaliação inicial")
        String name,

        @Min(value = 1, message = "Ordem deve ser maior ou igual a 1")
        @Schema(description = "Ordem da visita no protocolo; se omitida, será adicionada ao final", example = "1")
        Integer order,

        @NotNull(message = "Dia previsto é obrigatório")
        @Min(value = 0, message = "Dia previsto deve ser maior ou igual a 0")
        @Schema(description = "Dia relativo ao início do acompanhamento; 0 indica a visita inicial", example = "0")
        Integer day,

        @Size(max = 500, message = "Descrição deve ter no máximo 500 caracteres")
        @Schema(description = "Descrição opcional da visita", example = "Coleta de dados iniciais")
        String description,

        @Min(value = 0, message = "Janela anterior deve ser maior ou igual a 0")
        @Schema(description = "Tolerância em dias antes do dia previsto", example = "1")
        Integer windowBeforeDays,

        @Min(value = 0, message = "Janela posterior deve ser maior ou igual a 0")
        @Schema(description = "Tolerância em dias depois do dia previsto", example = "2")
        Integer windowAfterDays) {
}
