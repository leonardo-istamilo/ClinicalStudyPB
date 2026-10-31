package br.edu.uepb.clinicalstudypb.criteria;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Dados de um critério. {@code order} é opcional: na criação, se ausente, o critério vai para o fim
 * da lista do seu tipo; na alteração, se ausente, mantém a ordem atual.
 */
public record CriterionRequest(
        @NotNull(message = "Tipo é obrigatório")
        CriterionType type,

        @NotBlank(message = "Descrição é obrigatória")
        @Size(max = 1000, message = "Descrição deve ter no máximo 1000 caracteres")
        String description,

        @Min(value = 1, message = "Ordem deve ser maior ou igual a 1")
        Integer order) {
}
