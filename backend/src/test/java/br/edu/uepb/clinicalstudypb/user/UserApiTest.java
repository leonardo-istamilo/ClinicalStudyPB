package br.edu.uepb.clinicalstudypb.user;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Autorização do módulo de usuários (somente ADMIN) e contrato HTTP/erros. */
@ApiSliceTest
class UserApiTest extends AbstractApiTest {

    private static final String AUTH = "Authorization";

    private UserResponse sample() {
        return UserResponse.from(TestData.user(Role.PESQUISADOR, true));
    }

    // ---------- autorização ----------

    @Test
    @DisplayName("sem token: 401 em todas as rotas de usuários")
    void withoutToken() throws Exception {
        UUID id = UUID.randomUUID();
        mvc.perform(get("/api/users")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/users/{id}", id)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(put("/api/users/{id}", id).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/users/{id}", id)).andExpect(status().isUnauthorized());
        verifyNoInteractions(userService);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR", "PARTICIPANTE"})
    @DisplayName("perfis diferentes de ADMIN recebem 403 em todas as rotas de usuários")
    void nonAdminForbidden(Role role) throws Exception {
        UUID id = UUID.randomUUID();
        String token = bearer(role);

        mvc.perform(get("/api/users").header(AUTH, token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
        mvc.perform(get("/api/users/{id}", id).header(AUTH, token)).andExpect(status().isForbidden());
        mvc.perform(post("/api/users").header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(new UserCreateRequest("N", "n@x.com", "Senha@123", Role.ADMIN))))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/users/{id}", id).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(new UserUpdateRequest("N", Role.ADMIN, true, null))))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/api/users/{id}", id).header(AUTH, token)).andExpect(status().isForbidden());

        verifyNoInteractions(userService);
    }

    // ---------- ADMIN: fluxo feliz ----------

    @Test
    void adminListsUsers() throws Exception {
        when(userService.list(any())).thenReturn(new PageResponse<>(List.of(sample()), 0, 20, 1, 1));

        mvc.perform(get("/api/users").header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].passwordHash").doesNotExist());
    }

    @Test
    void adminCreatesUser() throws Exception {
        when(userService.create(any())).thenReturn(sample());

        mvc.perform(post("/api/users").header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(new UserCreateRequest("Maria", "maria@x.com", "Senha@123", Role.PESQUISADOR))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("PESQUISADOR"));
    }

    @Test
    void adminGetsUser() throws Exception {
        UserResponse r = sample();
        when(userService.get(r.id())).thenReturn(r);

        mvc.perform(get("/api/users/{id}", r.id()).header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(r.email()));
    }

    @Test
    void adminUpdatesUser() throws Exception {
        UserResponse r = sample();
        when(userService.update(any(), any())).thenReturn(r);

        mvc.perform(put("/api/users/{id}", r.id()).header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(new UserUpdateRequest("Novo", Role.COORDENADOR, true, null))))
                .andExpect(status().isOk());
    }

    @Test
    void adminDeactivatesUser() throws Exception {
        UUID id = UUID.randomUUID();

        mvc.perform(delete("/api/users/{id}", id).header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isNoContent());
        verify(userService).deactivate(id);
    }

    // ---------- validação e erros ----------

    @Test
    @DisplayName("cadastro com dados inválidos devolve 400 e não chama o serviço")
    void createInvalid() throws Exception {
        mvc.perform(post("/api/users").header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"email\":\"ruim\",\"password\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.name").value("Nome é obrigatório"))
                .andExpect(jsonPath("$.details.email").value("E-mail inválido"))
                .andExpect(jsonPath("$.details.password").value("Senha deve ter entre 8 e 72 caracteres"))
                .andExpect(jsonPath("$.details.role").value("Perfil é obrigatório"));
        verify(userService, never()).create(any());
    }

    @Test
    void updateInvalid() throws Exception {
        mvc.perform(put("/api/users/{id}", UUID.randomUUID()).header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\" \"}"))
                .andExpect(status().isBadRequest());
        verify(userService, never()).update(any(), any());
    }

    @Test
    @DisplayName("e-mail duplicado devolve 409")
    void createConflict() throws Exception {
        when(userService.create(any())).thenThrow(new ConflictException("E-mail já cadastrado"));

        mvc.perform(post("/api/users").header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(new UserCreateRequest("Maria", "maria@x.com", "Senha@123", Role.ADMIN))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("E-mail já cadastrado"));
    }

    @Test
    void integrityViolationIs409() throws Exception {
        when(userService.get(any())).thenThrow(new DataIntegrityViolationException("x"));

        mvc.perform(get("/api/users/{id}", UUID.randomUUID()).header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isConflict());
    }

    @Test
    void notFoundIs404() throws Exception {
        when(userService.get(any())).thenThrow(new ResourceNotFoundException("Usuário não encontrado"));

        mvc.perform(get("/api/users/{id}", UUID.randomUUID()).header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Usuário não encontrado"));
    }

    @Test
    void invalidUuidIs400() throws Exception {
        mvc.perform(get("/api/users/{id}", "nao-e-uuid").header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void malformedJsonIs400() throws Exception {
        mvc.perform(post("/api/users").header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON).content("{nao-e-json"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unsupportedMethodIs405() throws Exception {
        mvc.perform(patch("/api/users").header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    void unknownRouteIs404() throws Exception {
        mvc.perform(get("/api/rota-que-nao-existe").header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("erro inesperado devolve 500 sem vazar detalhes internos")
    void unexpectedErrorIs500() throws Exception {
        when(userService.get(any())).thenThrow(new RuntimeException("detalhe interno secreto"));

        mvc.perform(get("/api/users/{id}", UUID.randomUUID()).header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message").value("Erro interno do servidor"));
    }
}
