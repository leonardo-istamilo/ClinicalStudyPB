package br.edu.uepb.clinicalstudypb.visit;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Atividade prevista dentro de uma visita do protocolo.")
public record VisitActivityRequest(
        @NotBlank(message = "Nome da atividade é obrigatório")
        @Size(max = 150, message = "Nome da atividade deve ter no máximo 150 caracteres")
        @Schema(description = "Nome da atividade prevista", example = "Aferir pressão arterial")
        String name,

        @Size(max = 500, message = "Descrição deve ter no máximo 500 caracteres")
        @Schema(description = "Descrição opcional da atividade", example = "Registrar medida fictícia")
        String description,

        @Min(value = 1, message = "Ordem deve ser maior ou igual a 1")
        @Schema(description = "Ordem da atividade na visita; se omitida, será adicionada ao final", example = "1")
        Integer order) {
}
