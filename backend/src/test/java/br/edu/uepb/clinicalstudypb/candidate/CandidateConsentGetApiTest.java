package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** GET do consentimento: COORDENADOR e PESQUISADOR consultam; demais perfis e anônimos são barrados. */
@WebMvcTest(controllers = CandidateConsentController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class CandidateConsentGetApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/candidates/{candidateId}/consent";

    @MockBean
    protected CandidateConsentService candidateConsentService;

    private CandidateConsentResponse consent(UUID studyId, UUID candidateId) {
        return consent(studyId, candidateId, ConsentDecision.ACEITO);
    }

    private CandidateConsentResponse consent(UUID studyId, UUID candidateId, ConsentDecision decision) {
        return new CandidateConsentResponse(UUID.randomUUID(), studyId, candidateId, decision,
                Instant.parse("2026-11-08T10:00:00Z"), UUID.randomUUID(), "Observação fictícia");
    }

    @Test
    void coordinatorCanRegisterConsentDecision() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        CandidateConsentResponse response = consent(studyId, candidateId, ConsentDecision.RECUSADO);
        when(candidateConsentService.accept(
                eq(studyId), eq(candidateId), any(), eq(TestData.email(Role.COORDENADOR)))).thenReturn(response);

        mvc.perform(post(URL, studyId, candidateId)
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content(json(new CandidateConsentRequest(ConsentDecision.RECUSADO, "Recusa fictícia"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.decision").value("RECUSADO"))
                .andExpect(jsonPath("$.registeredById").exists())
                .andExpect(jsonPath("$.note").value("Observação fictícia"));
    }

    @Test
    void invalidCandidateOrStudyStatusReturns422() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateConsentService.accept(
                eq(studyId), eq(candidateId), any(), eq(TestData.email(Role.COORDENADOR))))
                .thenThrow(new BusinessException("O estudo deve estar em RECRUTAMENTO para registrar consentimento"));

        mvc.perform(post(URL, studyId, candidateId)
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content(json(new CandidateConsentRequest(ConsentDecision.ACEITO, null))))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422))
                .andExpect(jsonPath("$.message").value(
                        "O estudo deve estar em RECRUTAMENTO para registrar consentimento"));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"COORDENADOR", "PESQUISADOR"})
    void coordinatorAndResearcherCanReadConsent(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        CandidateConsentResponse response = consent(studyId, candidateId);
        when(candidateConsentService.get(studyId, candidateId)).thenReturn(response);

        mvc.perform(get(URL, studyId, candidateId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(response.id().toString()))
                .andExpect(jsonPath("$.studyId").value(studyId.toString()))
                .andExpect(jsonPath("$.candidateId").value(candidateId.toString()))
                .andExpect(jsonPath("$.decision").value("ACEITO"))
                .andExpect(jsonPath("$.acceptedAt").exists())
                .andExpect(jsonPath("$.note").value("Observação fictícia"));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotReadConsent(Role role) throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(candidateConsentService);
    }

    @Test
    void withoutTokenCannotReadConsent() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID()))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(candidateConsentService);
    }

    @Test
    void candidateNotFoundReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateConsentService.get(studyId, candidateId))
                .thenThrow(new ResourceNotFoundException("Candidato não encontrado"));

        mvc.perform(get(URL, studyId, candidateId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Candidato não encontrado"));
    }

    @Test
    void candidateWithoutConsentReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(candidateConsentService.get(studyId, candidateId))
                .thenThrow(new ResourceNotFoundException("O candidato ainda não possui consentimento registrado"));

        mvc.perform(get(URL, studyId, candidateId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("O candidato ainda não possui consentimento registrado"));
    }
}
