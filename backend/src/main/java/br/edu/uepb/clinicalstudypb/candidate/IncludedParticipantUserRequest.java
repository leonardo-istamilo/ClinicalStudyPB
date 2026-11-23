package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/** Corpo do vínculo entre participante incluído e usuário PARTICIPANTE (RF17). */
public record IncludedParticipantUserRequest(
        @NotNull(message = "Usuário é obrigatório")
        UUID userId) {
}
