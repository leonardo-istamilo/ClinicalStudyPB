package br.edu.uepb.clinicalstudypb.study;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record StudyRequest(
        @NotBlank(message = "Título é obrigatório")
        @Size(max = 200, message = "Título deve ter no máximo 200 caracteres")
        String title,

        @NotBlank(message = "Objetivo é obrigatório")
        @Size(max = 2000, message = "Objetivo deve ter no máximo 2000 caracteres")
        String objective,

        @NotNull(message = "Responsável é obrigatório")
        UUID responsibleId,

        @NotNull(message = "Data de início é obrigatória")
        LocalDate startDate,

        @NotNull(message = "Data de término é obrigatória")
        LocalDate endDate,

        @NotNull(message = "Limite de participantes é obrigatório")
        @Positive(message = "Limite de participantes deve ser maior que zero")
        Integer participantLimit) {
}
