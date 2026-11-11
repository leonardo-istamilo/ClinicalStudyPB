package br.edu.uepb.clinicalstudypb.study;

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
import java.time.LocalDate;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF07: PATCH /api/studies/{id}/status — PESQUISADOR e COORDENADOR alteram; ADMIN e PARTICIPANTE não. */
@ApiSliceTest
class StudyStatusApiTest extends AbstractApiTest {

    private static final String AUTH = "Authorization";
    private static final String URL = "/api/studies/{id}/status";
    private static final String BODY = "{\"status\":\"RECRUTAMENTO\"}";

    private StudyResponse sample(StudyStatus status) {
        return new StudyResponse(UUID.randomUUID(), "Estudo", "Objetivo",
                new StudyResponse.Responsible(UUID.randomUUID(), "Ana"),
                LocalDate.of(2026, 11, 1), LocalDate.of(2027, 1, 1), 30,
                status, Instant.parse("2026-10-01T10:00:00Z"));
    }

    @Test
    void withoutTokenIs401() throws Exception {
        mvc.perform(patch(URL, UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(studyService);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void researcherAndCoordinatorCanChangeStatus(Role role) throws Exception {
        StudyResponse r = sample(StudyStatus.RECRUTAMENTO);
        when(studyService.changeStatus(eq(r.id()), eq(StudyStatus.RECRUTAMENTO))).thenReturn(r);

        mvc.perform(patch(URL, r.id()).header(AUTH, bearer(role))
                        .contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RECRUTAMENTO"));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesGet403(Role role) throws Exception {
        mvc.perform(patch(URL, UUID.randomUUID()).header(AUTH, bearer(role))
                        .contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isForbidden());
        verify(studyService, never()).changeStatus(any(), any());
    }

    @Test
    @DisplayName("corpo sem estado devolve 400")
    void missingStatusIs400() throws Exception {
        mvc.perform(patch(URL, UUID.randomUUID()).header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.status").value("Estado é obrigatório"));
        verify(studyService, never()).changeStatus(any(), any());
    }

    @Test
    @DisplayName("estado inexistente no corpo devolve 400")
    void unknownStatusIs400() throws Exception {
        mvc.perform(patch(URL, UUID.randomUUID()).header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"PAUSADO\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("transição inválida devolve 409")
    void invalidTransitionIs409() throws Exception {
        when(studyService.changeStatus(any(), any()))
                .thenThrow(new ConflictException("Transição não permitida: PLANEJAMENTO → EXECUCAO"));

        mvc.perform(patch(URL, UUID.randomUUID()).header(AUTH, bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"EXECUCAO\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Transição não permitida: PLANEJAMENTO → EXECUCAO"));
    }

    @Test
    void studyNotFoundIs404() throws Exception {
        when(studyService.changeStatus(any(), any())).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(patch(URL, UUID.randomUUID()).header(AUTH, bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isNotFound());
    }
}
