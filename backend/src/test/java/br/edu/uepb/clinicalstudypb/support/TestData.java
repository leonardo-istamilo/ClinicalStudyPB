package br.edu.uepb.clinicalstudypb.support;

import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;

import java.time.Instant;
import java.util.UUID;

public final class TestData {

    private TestData() {
    }

    public static User user(Role role, boolean active) {
        User u = new User();
        u.setId(UUID.randomUUID());
        u.setName("Usuário " + role.name());
        u.setEmail(email(role));
        u.setPasswordHash("hash");
        u.setRole(role);
        u.setActive(active);
        u.setCreatedAt(Instant.parse("2026-10-01T10:00:00Z"));
        return u;
    }

    public static String email(Role role) {
        return role.name().toLowerCase() + "@test.local";
    }
}
