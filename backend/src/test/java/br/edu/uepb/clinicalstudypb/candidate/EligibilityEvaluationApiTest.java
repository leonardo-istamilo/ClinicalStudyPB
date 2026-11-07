package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;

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

@WebMvcTest(controllers = EligibilityEvaluationController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class EligibilityEvaluationApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/candidates/{candidateId}/evaluations";

    @Test
    void withoutTokenIsUnauthorized() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID()))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(eligibilityEvaluationService);
    }

    @Test
    void coordinatorCanCreateAndReadEvaluationHistory() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        EvaluationResponse response = sample(candidateId);
        when(eligibilityEvaluationService.create(eq(studyId), eq(candidateId), any())).thenReturn(response);
        when(eligibilityEvaluationService.list(studyId, candidateId)).thenReturn(List.of(response));
        when(eligibilityEvaluationService.get(studyId, candidateId, response.id())).thenReturn(response);
        String token = bearer(Role.COORDENADOR);

        mvc.perform(post(URL, studyId, candidateId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(request())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.result").value("ELEGIVEL"))
                .andExpect(jsonPath("$.answers").isArray());
        mvc.perform(get(URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].candidateId").value(candidateId.toString()));
        mvc.perform(get(URL + "/{evaluationId}", studyId, candidateId, response.id())
                        .header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(response.id().toString()));
    }

    @Test
    void researcherCanReadButCannotCreateEvaluation() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        EvaluationResponse response = sample(candidateId);
        when(eligibilityEvaluationService.list(studyId, candidateId)).thenReturn(List.of(response));
        String token = bearer(Role.PESQUISADOR);

        mvc.perform(get(URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isOk());
        mvc.perform(post(URL, studyId, candidateId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(request())))
                .andExpect(status().isForbidden());

        verify(eligibilityEvaluationService, never()).create(any(), any(), any());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotAccessEvaluationEndpoints(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        String token = bearer(role);

        mvc.perform(get(URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isForbidden());
        mvc.perform(post(URL, studyId, candidateId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(request())))
                .andExpect(status().isForbidden());

        verifyNoInteractions(eligibilityEvaluationService);
    }

    @Test
    void invalidRequestIsBadRequest() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID())
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"answers\":[]}"))
                .andExpect(status().isBadRequest());
        verify(eligibilityEvaluationService, never()).create(any(), any(), any());
    }

    @Test
    void candidateNotFoundIsNotFound() throws Exception {
        when(eligibilityEvaluationService.list(any(), any()))
                .thenThrow(new ResourceNotFoundException("Candidato não encontrado"));

        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID())
                        .header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound());
    }

    @Test
    void invalidStudyCriteriaAreUnprocessable() throws Exception {
        when(eligibilityEvaluationService.create(any(), any(), any()))
                .thenThrow(new BusinessException("Informe exatamente uma resposta para cada critério do estudo"));

        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID())
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(request())))
                .andExpect(status().isUnprocessableEntity());
    }

    private EvaluationRequest request() {
        return new EvaluationRequest(List.of(
                new EvaluationAnswerRequest(UUID.randomUUID(), CriterionAnswer.ATENDE)));
    }

    private EvaluationResponse sample(UUID candidateId) {
        return new EvaluationResponse(UUID.randomUUID(), candidateId, EligibilityResult.ELEGIVEL,
                Instant.parse("2026-11-07T12:00:00Z"),
                List.of(new EvaluationAnswerResponse(UUID.randomUUID(), "Maior de idade", CriterionAnswer.ATENDE)));
    }
}
