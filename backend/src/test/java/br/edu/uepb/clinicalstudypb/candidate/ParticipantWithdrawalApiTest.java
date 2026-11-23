package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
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
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF16: somente COORDENADOR registra a retirada; PESQUISADOR e COORDENADOR a consultam. */
@WebMvcTest(controllers = ParticipantWithdrawalController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class ParticipantWithdrawalApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/included-participants/{participantId}/withdrawal";

    @MockBean
    protected ParticipantWithdrawalService withdrawalService;

    private final UUID studyId = UUID.randomUUID();
    private final UUID participantId = UUID.randomUUID();

    private WithdrawalResponse sample() {
        return new WithdrawalResponse(participantId, studyId, Instant.parse("2026-11-20T15:00:00Z"),
                "Desistência", UUID.randomUUID(), 2);
    }

    @Test
    void coordinatorRegistersWithdrawal() throws Exception {
        when(withdrawalService.withdraw(eq(studyId), eq(participantId), any(WithdrawalRequest.class),
                eq(TestData.email(Role.COORDENADOR)))).thenReturn(sample());

        mvc.perform(post(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of("reason", "Desistência"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.participantId").value(participantId.toString()))
                .andExpect(jsonPath("$.studyId").value(studyId.toString()))
                .andExpect(jsonPath("$.withdrawnAt").value("2026-11-20T15:00:00Z"))
                .andExpect(jsonPath("$.reason").value("Desistência"))
                .andExpect(jsonPath("$.cancelledVisits").value(2));
    }

    @Test
    void bodyIsOptional() throws Exception {
        when(withdrawalService.withdraw(eq(studyId), eq(participantId), isNull(),
                eq(TestData.email(Role.COORDENADOR)))).thenReturn(sample());

        mvc.perform(post(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isCreated());
    }

    @Test
    void reasonLongerThan500CharactersReturns400() throws Exception {
        mvc.perform(post(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("reason", "x".repeat(501)))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.reason").exists());

        verifyNoInteractions(withdrawalService);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "PARTICIPANTE"})
    void otherRolesCannotRegisterWithdrawal(Role role) throws Exception {
        mvc.perform(post(URL, studyId, participantId).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(withdrawalService);
    }

    @Test
    void withoutTokenCannotRegisterOrReadWithdrawal() throws Exception {
        mvc.perform(post(URL, studyId, participantId)).andExpect(status().isUnauthorized());
        mvc.perform(get(URL, studyId, participantId)).andExpect(status().isUnauthorized());

        verifyNoInteractions(withdrawalService);
    }

    @Test
    void secondWithdrawalReturnsConflict() throws Exception {
        when(withdrawalService.withdraw(eq(studyId), eq(participantId), any(), any()))
                .thenThrow(new ConflictException("O participante já foi retirado do estudo"));

        mvc.perform(post(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("O participante já foi retirado do estudo"));
    }

    @Test
    void participantOutsideTheStudyReturns404() throws Exception {
        when(withdrawalService.withdraw(eq(studyId), eq(participantId), any(), any()))
                .thenThrow(new ResourceNotFoundException("Participante não incluído neste estudo"));

        mvc.perform(post(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isNotFound());
    }

    @Test
    void invalidIdentifierReturns400() throws Exception {
        mvc.perform(post(URL, studyId, "nao-e-uuid").header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(withdrawalService);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void researcherAndCoordinatorCanReadWithdrawal(Role role) throws Exception {
        when(withdrawalService.get(studyId, participantId)).thenReturn(sample());

        mvc.perform(get(URL, studyId, participantId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.participantId").value(participantId.toString()))
                .andExpect(jsonPath("$.withdrawnAt").value("2026-11-20T15:00:00Z"));
        verify(withdrawalService).get(studyId, participantId);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotReadWithdrawal(Role role) throws Exception {
        mvc.perform(get(URL, studyId, participantId).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(withdrawalService);
    }

    @Test
    void readingWithdrawalOfActiveParticipantReturns404() throws Exception {
        when(withdrawalService.get(studyId, participantId))
                .thenThrow(new ResourceNotFoundException("O participante não foi retirado do estudo"));

        mvc.perform(get(URL, studyId, participantId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound());
    }
}
