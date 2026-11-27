package br.edu.uepb.clinicalstudypb.candidate;

import jakarta.validation.constraints.NotNull;

public record WithdrawalRequestDecision(@NotNull Decision decision) {
    public enum Decision { APROVAR, REJEITAR }
}
