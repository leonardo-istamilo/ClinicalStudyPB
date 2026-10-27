package br.edu.uepb.clinicalstudypb.study;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.user.PageResponse;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Autorização por perfil nos estudos: escrita (ADMIN, PESQUISADOR) e leitura (+ COORDENADOR). */
@ApiSliceTest
class StudyApiTest extends AbstractApiTest {

    private static final String AUTH = "Authorization";

    private StudyRequest validRequest() {
        return new StudyRequest("Estudo", "Objetivo", UUID.randomUUID(),
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1), 30);
    }

    private StudyResponse sample() {
        return new StudyResponse(UUID.randomUUID(), "Estudo", "Objetivo",
                new StudyResponse.Responsible(UUID.randomUUID(), "Ana"),
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1), 30,
                StudyStatus.PLANEJAMENTO, Instant.parse("2026-10-01T10:00:00Z"));
    }

    @Test
    void withoutTokenIs401() throws Exception {
        mvc.perform(get("/api/studies")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/studies").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(studyService);
    }

    // ---------- escrita: ADMIN e PESQUISADOR ----------

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR"})
    void writersCanCreateAndUpdate(Role role) throws Exception {
        StudyResponse r = sample();
        when(studyService.create(any())).thenReturn(r);
        when(studyService.update(any(), any())).thenReturn(r);
        String token = bearer(role);

        mvc.perform(post("/api/studies").header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PLANEJAMENTO"));
        mvc.perform(put("/api/studies/{id}", r.id()).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isOk());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"COORDENADOR", "PARTICIPANTE"})
    void nonWritersGet403OnCreateAndUpdate(Role role) throws Exception {
        String token = bearer(role);

        mvc.perform(post("/api/studies").header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());
        mvc.perform(put("/api/studies/{id}", UUID.randomUUID()).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());

        verify(studyService, never()).create(any());
        verify(studyService, never()).update(any(), any());
    }

    // ---------- leitura: ADMIN, PESQUISADOR e COORDENADOR ----------

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "COORDENADOR"})
    void readersCanListAndGet(Role role) throws Exception {
        StudyResponse r = sample();
        when(studyService.list(any())).thenReturn(new PageResponse<>(List.of(r), 0, 20, 1, 1));
        when(studyService.get(r.id())).thenReturn(r);
        String token = bearer(role);

        mvc.perform(get("/api/studies").header(AUTH, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Estudo"));
        mvc.perform(get("/api/studies/{id}", r.id()).header(AUTH, token))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("PARTICIPANTE não lê estudos pela API web (403)")
    void participantCannotRead() throws Exception {
        String token = bearer(Role.PARTICIPANTE);

        mvc.perform(get("/api/studies").header(AUTH, token)).andExpect(status().isForbidden());
        mvc.perform(get("/api/studies/{id}", UUID.randomUUID()).header(AUTH, token))
                .andExpect(status().isForbidden());
        verifyNoInteractions(studyService);
    }

    // ---------- validação e regras ----------

    @Test
    void createInvalidIs400() throws Exception {
        mvc.perform(post("/api/studies").header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"participantLimit\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.title").value("Título é obrigatório"))
                .andExpect(jsonPath("$.details.participantLimit")
                        .value("Limite de participantes deve ser maior que zero"))
                .andExpect(jsonPath("$.details.responsibleId").value("Responsável é obrigatório"));
        verify(studyService, never()).create(any());
    }

    @Test
    @DisplayName("violação de regra de negócio devolve 422")
    void businessRuleIs422() throws Exception {
        when(studyService.create(any()))
                .thenThrow(new BusinessException("O responsável deve ser um usuário PESQUISADOR ativo"));

        mvc.perform(post("/api/studies").header(AUTH, bearer(Role.ADMIN))
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("O responsável deve ser um usuário PESQUISADOR ativo"));
    }

    @Test
    void studyNotFoundIs404() throws Exception {
        when(studyService.get(any())).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(get("/api/studies/{id}", UUID.randomUUID()).header(AUTH, bearer(Role.ADMIN)))
                .andExpect(status().isNotFound());
    }
}
