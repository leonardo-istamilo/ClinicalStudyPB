package br.edu.uepb.clinicalstudypb.security;

import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private static final String SECRET = "segredo-de-teste-com-mais-de-32-caracteres-ok";

    private JwtService service;

    @BeforeEach
    void setUp() {
        service = new JwtService();
        ReflectionTestUtils.setField(service, "secretKey", SECRET);
        ReflectionTestUtils.setField(service, "expirationMinutes", 60L);
    }

    @Test
    @DisplayName("gera token cujo subject é o e-mail e que expira no futuro")
    void generatesValidToken() {
        User user = TestData.user(Role.ADMIN, true);

        JwtService.GeneratedToken token = service.generate(user);

        assertThat(token.expiresAt()).isAfter(Instant.now());
        assertThat(service.extractUsername(token.token())).isEqualTo(user.getEmail());
        assertThat(service.validateAndGetSubject(token.token())).contains(user.getEmail());
    }

    @Test
    @DisplayName("rejeita token malformado")
    void rejectsGarbage() {
        assertThat(service.validateAndGetSubject("isso-nao-e-um-jwt")).isEmpty();
    }

    @Test
    @DisplayName("rejeita token assinado com outro segredo")
    void rejectsTokenSignedWithAnotherSecret() {
        JwtService other = new JwtService();
        ReflectionTestUtils.setField(other, "secretKey", "outro-segredo-totalmente-diferente-123456");
        ReflectionTestUtils.setField(other, "expirationMinutes", 60L);
        String forged = other.generate(TestData.user(Role.ADMIN, true)).token();

        assertThat(service.validateAndGetSubject(forged)).isEmpty();
    }

    @Test
    @DisplayName("rejeita token expirado")
    void rejectsExpiredToken() {
        ReflectionTestUtils.setField(service, "expirationMinutes", -5L);
        String expired = service.generate(TestData.user(Role.ADMIN, true)).token();

        assertThat(service.validateAndGetSubject(expired)).isEmpty();
    }

    @Test
    @DisplayName("rejeita token vazio")
    void rejectsEmpty() {
        assertThat(service.validateAndGetSubject("")).isEmpty();
    }
}
