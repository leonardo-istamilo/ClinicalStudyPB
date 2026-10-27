package br.edu.uepb.clinicalstudypb.auth;

import br.edu.uepb.clinicalstudypb.user.UserResponse;

import java.time.Instant;

public record LoginResponse(
        String token,
        String type,
        Instant expiresAt,
        UserResponse user) {
}
