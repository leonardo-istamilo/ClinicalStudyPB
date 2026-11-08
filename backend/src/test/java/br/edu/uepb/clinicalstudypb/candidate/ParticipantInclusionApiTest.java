package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {CandidateConsentController.class, IncludedParticipantController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class ParticipantInclusionApiTest extends AbstractApiTest {

    private static final String CONSENT_URL = "/api/studies/{studyId}/candidates/{candidateId}/consent";
    private static final String INCLUSION_URL = "/api/studies/{studyId}/candidates/{candidateId}/inclusion";

    @MockBean
    protected CandidateConsentService candidateConsentService;

    @MockBean
    protected IncludedParticipantService includedParticipantService;

    @Test
    void coordinatorCanRecordConsentAndIncludeCandidate() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        CandidateConsentResponse consent = new CandidateConsentResponse(
                UUID.randomUUID(), studyId, candidateId, ConsentDecision.ACEITO,
                Instant.parse("2026-11-08T10:00:00Z"), null, null);
        IncludedParticipantResponse included = new IncludedParticipantResponse(
                UUID.randomUUID(), studyId, candidateId, Instant.parse("2026-11-08T10:01:00Z"));
        when(candidateConsentService.accept(
                eq(studyId), eq(candidateId), isNull(), eq(TestData.email(Role.COORDENADOR)))).thenReturn(consent);
        when(includedParticipantService.include(studyId, candidateId)).thenReturn(included);
        String token = bearer(Role.COORDENADOR);

        mvc.perform(post(CONSENT_URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.candidateId").value(candidateId.toString()))
                .andExpect(jsonPath("$.acceptedAt").exists());
        mvc.perform(post(INCLUSION_URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studyId").value(studyId.toString()))
                .andExpect(jsonPath("$.candidateId").value(candidateId.toString()));
    }

    @Test
    void researcherCannotRecordConsentOrIncludeCandidate() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        String token = bearer(Role.PESQUISADOR);

        mvc.perform(post(CONSENT_URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isForbidden());
        mvc.perform(post(INCLUSION_URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isForbidden());

        verify(candidateConsentService, never()).accept(eq(studyId), eq(candidateId), any(), any());
        verify(includedParticipantService, never()).include(eq(studyId), eq(candidateId));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotRecordConsentOrIncludeCandidate(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        String token = bearer(role);

        mvc.perform(post(CONSENT_URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isForbidden());
        mvc.perform(post(INCLUSION_URL, studyId, candidateId).header("Authorization", token))
                .andExpect(status().isForbidden());

        verifyNoInteractions(candidateConsentService, includedParticipantService);
    }

    @Test
    void withoutTokenCannotRecordConsentOrIncludeCandidate() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();

        mvc.perform(post(CONSENT_URL, studyId, candidateId).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
        mvc.perform(post(INCLUSION_URL, studyId, candidateId).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(candidateConsentService, includedParticipantService);
    }

    @Test
    void inclusionRuleFailureReturnsUnprocessableEntity() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(includedParticipantService.include(studyId, candidateId))
                .thenThrow(new BusinessException("O candidato não possui consentimento aceito"));

        mvc.perform(post(INCLUSION_URL, studyId, candidateId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("O candidato não possui consentimento aceito"));
    }

    @Test
    void ineligibleCandidateReturnsUnprocessableEntity() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(includedParticipantService.include(studyId, candidateId))
                .thenThrow(new BusinessException("A avaliação mais recente do candidato não é ELEGIVEL"));

        mvc.perform(post(INCLUSION_URL, studyId, candidateId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422))
                .andExpect(jsonPath("$.message").value(
                        "A avaliação mais recente do candidato não é ELEGIVEL"));
    }

    @Test
    void duplicateInclusionReturnsConflict() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(includedParticipantService.include(studyId, candidateId))
                .thenThrow(new ConflictException("O candidato já está incluído neste estudo"));

        mvc.perform(post(INCLUSION_URL, studyId, candidateId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("O candidato já está incluído neste estudo"));
    }

    @Test
    void fullStudyReturnsConflict() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID candidateId = UUID.randomUUID();
        when(includedParticipantService.include(studyId, candidateId))
                .thenThrow(new ConflictException("O limite de participantes do estudo foi atingido"));

        mvc.perform(post(INCLUSION_URL, studyId, candidateId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("O limite de participantes do estudo foi atingido"));
    }
}
