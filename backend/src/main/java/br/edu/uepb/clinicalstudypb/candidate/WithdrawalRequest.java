package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.constraints.Size;

/** Corpo da retirada do participante (RF16). O motivo é opcional e deve ser fictício. */
public record WithdrawalRequest(
        @Size(max = 500, message = "Motivo deve ter no máximo 500 caracteres")
        String reason) {
}
