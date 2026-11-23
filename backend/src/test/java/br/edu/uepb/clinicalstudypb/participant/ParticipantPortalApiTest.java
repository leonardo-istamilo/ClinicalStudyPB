package br.edu.uepb.clinicalstudypb.participant;

import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.study.StudyStatus;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF17/RF18: somente PARTICIPANTE consulta os próprios estudos e visitas; o usuário vem sempre do token. */
@WebMvcTest(controllers = ParticipantPortalController.class)
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class ParticipantPortalApiTest extends AbstractApiTest {

    private static final String STUDIES_URL = "/api/me/studies";
    private static final String VISITS_URL = "/api/me/visits";

    @MockBean
    protected ParticipantPortalService portalService;

    private final String email = TestData.email(Role.PARTICIPANTE);

    @Test
    void participantReadsOwnStudies() throws Exception {
        UUID participantId = UUID.randomUUID();
        UUID studyId = UUID.randomUUID();
        when(portalService.myStudies(email)).thenReturn(List.of(new MyStudyResponse(participantId, studyId,
                "Estudo A", "Objetivo fictício", StudyStatus.EXECUCAO, LocalDate.parse("2026-10-01"),
                LocalDate.parse("2027-10-01"), Instant.parse("2026-11-01T10:00:00Z"), false, null)));

        mvc.perform(get(STUDIES_URL).header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].participantId").value(participantId.toString()))
                .andExpect(jsonPath("$[0].studyId").value(studyId.toString()))
                .andExpect(jsonPath("$[0].title").value("Estudo A"))
                .andExpect(jsonPath("$[0].studyStatus").value("EXECUCAO"))
                .andExpect(jsonPath("$[0].withdrawn").value(false))
                // dados internos do estudo não são expostos ao participante
                .andExpect(jsonPath("$[0].responsible").doesNotExist())
                .andExpect(jsonPath("$[0].participantLimit").doesNotExist());
        verify(portalService).myStudies(email);
    }

    @Test
    void participantWithoutStudiesGetsEmptyList() throws Exception {
        when(portalService.myStudies(email)).thenReturn(List.of());

        mvc.perform(get(STUDIES_URL).header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "COORDENADOR"})
    void otherRolesCannotReadMyStudiesOrMyVisits(Role role) throws Exception {
        String token = bearer(role);

        mvc.perform(get(STUDIES_URL).header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(get(VISITS_URL).header("Authorization", token)).andExpect(status().isForbidden());

        verifyNoInteractions(portalService);
    }

    @Test
    void withoutTokenCannotReadMyStudiesOrMyVisits() throws Exception {
        mvc.perform(get(STUDIES_URL)).andExpect(status().isUnauthorized());
        mvc.perform(get(VISITS_URL)).andExpect(status().isUnauthorized());

        verifyNoInteractions(portalService);
    }

    @Test
    void identifiersSentByTheClientAreIgnored() throws Exception {
        when(portalService.myStudies(email)).thenReturn(List.of());

        mvc.perform(get(STUDIES_URL).param("userId", UUID.randomUUID().toString())
                        .header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk());

        verify(portalService).myStudies(email);
    }

    @Test
    void participantReadsUpcomingVisitsAndHistory() throws Exception {
        UUID studyId = UUID.randomUUID();
        MyVisitResponse upcoming = new MyVisitResponse(UUID.randomUUID(), studyId, "Estudo A", UUID.randomUUID(),
                "Visita 2", Instant.parse("2026-12-01T10:00:00Z"), ScheduledVisitStatus.AGENDADA);
        MyVisitResponse past = new MyVisitResponse(UUID.randomUUID(), studyId, "Estudo A", UUID.randomUUID(),
                "Visita 1", Instant.parse("2026-11-10T10:00:00Z"), ScheduledVisitStatus.REALIZADA);
        when(portalService.myVisits(email, null)).thenReturn(new MyVisitsResponse(List.of(upcoming), List.of(past)));

        mvc.perform(get(VISITS_URL).header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upcoming.length()").value(1))
                .andExpect(jsonPath("$.upcoming[0].plannedVisitName").value("Visita 2"))
                .andExpect(jsonPath("$.upcoming[0].status").value("AGENDADA"))
                .andExpect(jsonPath("$.history.length()").value(1))
                .andExpect(jsonPath("$.history[0].plannedVisitName").value("Visita 1"))
                .andExpect(jsonPath("$.history[0].status").value("REALIZADA"));
    }

    @Test
    void participantWithoutVisitsGetsEmptyLists() throws Exception {
        when(portalService.myVisits(email, null)).thenReturn(new MyVisitsResponse(List.of(), List.of()));

        mvc.perform(get(VISITS_URL).header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.upcoming.length()").value(0))
                .andExpect(jsonPath("$.history.length()").value(0));
    }

    @Test
    void studyFilterIsForwardedToTheService() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(portalService.myVisits(email, studyId)).thenReturn(new MyVisitsResponse(List.of(), List.of()));

        mvc.perform(get(VISITS_URL).param("studyId", studyId.toString())
                        .header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk());

        verify(portalService).myVisits(email, studyId);
    }

    @Test
    void invalidStudyFilterReturns400() throws Exception {
        mvc.perform(get(VISITS_URL).param("studyId", "nao-e-uuid")
                        .header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(portalService);
    }
}
