package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Autorização e erros dos candidatos (RF08): cadastro só COORDENADOR; consulta COORDENADOR e PESQUISADOR. */
@ApiSliceTest
class CandidateApiTest extends AbstractApiTest {

    private static final String AUTH = "Authorization";
    private static final String URL = "/api/studies/{studyId}/candidates";

    private CandidateRequest validRequest() {
        return new CandidateRequest("CAND-001", "Maria Fictícia");
    }

    private CandidateResponse sample(UUID studyId) {
        return new CandidateResponse(UUID.randomUUID(), studyId, "CAND-001", "Maria Fictícia",
                CandidateStatus.CADASTRADO, Instant.parse("2026-10-01T10:00:00Z"));
    }

    @Test
    void withoutTokenIs401() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID())).andExpect(status().isUnauthorized());
        verifyNoInteractions(candidateService);
    }

    @Test
    @DisplayName("COORDENADOR cadastra, lista e consulta candidatos")
    void coordinatorCanWriteAndRead() throws Exception {
        UUID studyId = UUID.randomUUID();
        CandidateResponse r = sample(studyId);
        when(candidateService.create(eq(studyId), any())).thenReturn(r);
        when(candidateService.list(studyId)).thenReturn(List.of(r));
        when(candidateService.get(studyId, r.id())).thenReturn(r);
        String token = bearer(Role.COORDENADOR);

        mvc.perform(post(URL, studyId).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("CAND-001"))
                .andExpect(jsonPath("$.status").value("CADASTRADO"));
        mvc.perform(get(URL, studyId).header(AUTH, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Maria Fictícia"));
        mvc.perform(get(URL + "/{candidateId}", studyId, r.id()).header(AUTH, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(r.id().toString()));
    }

    @Test
    @DisplayName("PESQUISADOR só lê: lista e consulta (200), cadastra (403)")
    void researcherIsReadOnly() throws Exception {
        UUID studyId = UUID.randomUUID();
        CandidateResponse r = sample(studyId);
        when(candidateService.list(studyId)).thenReturn(List.of(r));
        when(candidateService.get(studyId, r.id())).thenReturn(r);
        String token = bearer(Role.PESQUISADOR);

        mvc.perform(get(URL, studyId).header(AUTH, token)).andExpect(status().isOk());
        mvc.perform(get(URL + "/{candidateId}", studyId, r.id()).header(AUTH, token)).andExpect(status().isOk());
        mvc.perform(post(URL, studyId).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());

        verify(candidateService, never()).create(any(), any());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    @DisplayName("ADMIN e PARTICIPANTE não têm acesso aos candidatos (403)")
    void otherRolesAreForbidden(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        String token = bearer(role);

        mvc.perform(get(URL, studyId).header(AUTH, token)).andExpect(status().isForbidden());
        mvc.perform(get(URL + "/{candidateId}", studyId, UUID.randomUUID()).header(AUTH, token))
                .andExpect(status().isForbidden());
        mvc.perform(post(URL, studyId).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());
        verifyNoInteractions(candidateService);
    }

    @Test
    void createInvalidIs400() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"\",\"name\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.code").exists())
                .andExpect(jsonPath("$.details.name").value("Nome é obrigatório"));
        verify(candidateService, never()).create(any(), any());
    }

    @Test
    @DisplayName("identificador com caracteres inválidos devolve 400")
    void invalidCodeFormatIs400() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"CAND 001/\",\"name\":\"Maria\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.code").exists());
        verify(candidateService, never()).create(any(), any());
    }

    @Test
    void studyNotFoundIs404() throws Exception {
        when(candidateService.create(any(), any())).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Estudo não encontrado"));
    }

    @Test
    void candidateNotFoundIs404() throws Exception {
        when(candidateService.get(any(), any())).thenThrow(new ResourceNotFoundException("Candidato não encontrado"));

        mvc.perform(get(URL + "/{candidateId}", UUID.randomUUID(), UUID.randomUUID())
                        .header(AUTH, bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Candidato não encontrado"));
    }

    @Test
    void duplicatedCodeIs409() throws Exception {
        when(candidateService.create(any(), any()))
                .thenThrow(new ConflictException("Já existe um candidato com o identificador CAND-001 neste estudo"));

        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isConflict());
    }
}
