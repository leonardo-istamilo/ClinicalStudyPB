package br.edu.uepb.clinicalstudypb.study;

import jakarta.validation.constraints.NotNull;

public record StudyStatusRequest(
        @NotNull(message = "Estado é obrigatório")
        StudyStatus status) {
}
