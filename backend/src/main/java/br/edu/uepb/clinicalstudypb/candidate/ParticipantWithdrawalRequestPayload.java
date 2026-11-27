package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.constraints.Size;

public record ParticipantWithdrawalRequestPayload(
        @Size(max = 500, message = "Motivo deve ter no máximo 500 caracteres") String reason) { }
