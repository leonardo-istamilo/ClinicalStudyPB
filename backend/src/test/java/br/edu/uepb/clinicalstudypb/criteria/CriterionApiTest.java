package br.edu.uepb.clinicalstudypb.criteria;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Autorização e erros dos critérios (RF05): escrita só PESQUISADOR; leitura PESQUISADOR e COORDENADOR. */
@ApiSliceTest
class CriterionApiTest extends AbstractApiTest {

    private static final String AUTH = "Authorization";
    private static final String URL = "/api/studies/{studyId}/criteria";

    private CriterionRequest validRequest() {
        return new CriterionRequest(CriterionType.INCLUSAO, "Maior de 18 anos", 1);
    }

    private CriterionResponse sample(UUID studyId) {
        return new CriterionResponse(UUID.randomUUID(), studyId, CriterionType.INCLUSAO,
                "Maior de 18 anos", 1, Instant.parse("2026-10-01T10:00:00Z"));
    }

    @Test
    void withoutTokenIs401() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID())).andExpect(status().isUnauthorized());
        verifyNoInteractions(criterionService);
    }

    @Test
    @DisplayName("PESQUISADOR cadastra, lista e altera critérios")
    void researcherCanWriteAndRead() throws Exception {
        UUID studyId = UUID.randomUUID();
        CriterionResponse r = sample(studyId);
        when(criterionService.create(eq(studyId), any())).thenReturn(r);
        when(criterionService.list(eq(studyId), any())).thenReturn(List.of(r));
        when(criterionService.update(eq(studyId), eq(r.id()), any())).thenReturn(r);
        String token = bearer(Role.PESQUISADOR);

        mvc.perform(post(URL, studyId).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("INCLUSAO"))
                .andExpect(jsonPath("$.order").value(1));
        mvc.perform(get(URL, studyId).header(AUTH, token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].description").value("Maior de 18 anos"));
        mvc.perform(put(URL + "/{criterionId}", studyId, r.id()).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("COORDENADOR só lê: lista (200), cadastra e altera (403)")
    void coordinatorIsReadOnly() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(criterionService.list(eq(studyId), any())).thenReturn(List.of(sample(studyId)));
        String token = bearer(Role.COORDENADOR);

        mvc.perform(get(URL, studyId).header(AUTH, token)).andExpect(status().isOk());
        mvc.perform(post(URL, studyId).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());
        mvc.perform(put(URL + "/{criterionId}", studyId, UUID.randomUUID()).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());

        verify(criterionService, never()).create(any(), any());
        verify(criterionService, never()).update(any(), any(), any());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    @DisplayName("ADMIN e PARTICIPANTE não têm acesso aos critérios (403)")
    void otherRolesAreForbidden(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        String token = bearer(role);

        mvc.perform(get(URL, studyId).header(AUTH, token)).andExpect(status().isForbidden());
        mvc.perform(post(URL, studyId).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isForbidden());
        verifyNoInteractions(criterionService);
    }

    @Test
    void createInvalidIs400() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"description\":\"\",\"order\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.type").value("Tipo é obrigatório"))
                .andExpect(jsonPath("$.details.description").value("Descrição é obrigatória"))
                .andExpect(jsonPath("$.details.order").value("Ordem deve ser maior ou igual a 1"));
        verify(criterionService, never()).create(any(), any());
    }

    @Test
    @DisplayName("tipo inexistente no corpo ou no filtro devolve 400")
    void unknownTypeIs400() throws Exception {
        String token = bearer(Role.PESQUISADOR);

        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"OUTRO\",\"description\":\"Texto\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get(URL, UUID.randomUUID()).param("type", "OUTRO").header(AUTH, token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void studyNotFoundIs404() throws Exception {
        when(criterionService.create(any(), any())).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Estudo não encontrado"));
    }

    @Test
    void duplicatedOrderIs409() throws Exception {
        when(criterionService.create(any(), any()))
                .thenThrow(new ConflictException("Já existe um critério de INCLUSAO com a ordem 1 neste estudo"));

        mvc.perform(post(URL, UUID.randomUUID()).header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(validRequest())))
                .andExpect(status().isConflict());
    }
}
