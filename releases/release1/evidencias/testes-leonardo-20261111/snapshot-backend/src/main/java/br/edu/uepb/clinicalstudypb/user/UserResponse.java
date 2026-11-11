package br.edu.uepb.clinicalstudypb.user;

import java.time.Instant;
import java.util.UUID;

/** Nunca expõe o hash da senha. */
public record UserResponse(
        UUID id,
        String name,
        String email,
        Role role,
        boolean active,
        Instant createdAt) {

    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.isActive(), u.getCreatedAt());
    }
}
