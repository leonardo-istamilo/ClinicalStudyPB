package br.edu.uepb.clinicalstudypb.auth;

import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.user.UserResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;

import java.time.Instant;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Autenticação (JWT): login público, 401 para token ausente/inválido/expirado e /me autenticado. */
@ApiSliceTest
class AuthApiTest extends AbstractApiTest {

    @Test
    @DisplayName("POST /api/auth/login é público e devolve o token")
    void loginIsPublic() throws Exception {
        UserResponse user = UserResponse.from(TestData.user(Role.ADMIN, true));
        when(authService.login(any())).thenReturn(new LoginResponse("tok", "Bearer", Instant.now(), user));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(new LoginRequest("admin@test.local", "Senha@123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("tok"))
                .andExpect(jsonPath("$.type").value("Bearer"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());
    }

    @Test
    @DisplayName("login com corpo inválido devolve 400 com os campos")
    void loginInvalidBody() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nao-e-email\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.email").value("E-mail inválido"))
                .andExpect(jsonPath("$.details.password").value("Senha é obrigatória"));
    }

    @Test
    @DisplayName("login com credenciais erradas devolve 401")
    void loginBadCredentials() throws Exception {
        when(authService.login(any())).thenThrow(new BadCredentialsException("x"));

        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(new LoginRequest("admin@test.local", "errada"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Credenciais inválidas"));
    }

    @Test
    @DisplayName("GET /api/auth/me sem token devolve 401")
    void meWithoutToken() throws Exception {
        mvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("GET /api/auth/me com token válido devolve o usuário")
    void meWithToken() throws Exception {
        User u = TestData.user(Role.PESQUISADOR, true);
        when(authService.me(u.getEmail())).thenReturn(UserResponse.from(u));

        mvc.perform(get("/api/auth/me").header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(u.getEmail()))
                .andExpect(jsonPath("$.role").value("PESQUISADOR"));
    }

    @Test
    @DisplayName("token malformado devolve 401")
    void malformedToken() throws Exception {
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer abc.def.ghi"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("cabeçalho sem o prefixo Bearer devolve 401")
    void missingBearerPrefix() throws Exception {
        String token = bearer(Role.ADMIN).substring("Bearer ".length());

        mvc.perform(get("/api/auth/me").header("Authorization", token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("token de usuário desativado devolve 401")
    void tokenOfInactiveUser() throws Exception {
        User inactive = TestData.user(Role.ADMIN, false);
        when(userRepository.findByEmail(inactive.getEmail())).thenReturn(Optional.of(inactive));
        String token = jwtService.generate(inactive).token();

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("token de usuário que não existe mais devolve 401")
    void tokenOfDeletedUser() throws Exception {
        User ghost = TestData.user(Role.ADMIN, true);
        when(userRepository.findByEmail(ghost.getEmail())).thenReturn(Optional.empty());
        String token = jwtService.generate(ghost).token();

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }
}
