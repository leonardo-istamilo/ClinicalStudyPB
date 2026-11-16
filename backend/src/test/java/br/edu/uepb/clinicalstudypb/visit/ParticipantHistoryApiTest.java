package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF15: PESQUISADOR e COORDENADOR consultam o histórico; demais perfis e anônimos são barrados. */
@ApiSliceTest
class ParticipantHistoryApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/included-participants/{participantId}/history";

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void researcherAndCoordinatorCanReadParticipantHistory(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        VisitEvaluationResultResponse result = new VisitEvaluationResultResponse(UUID.randomUUID(), visitId,
                UUID.randomUUID(), "Aferir pressão", UUID.randomUUID(), "120/80 (fictício)", "",
                Instant.parse("2030-01-10T12:00:00Z"));
        when(participantHistoryService.getHistory(studyId, participantId)).thenReturn(
                new ParticipantHistoryResponse(participantId, studyId, List.of(
                        new ParticipantHistoryResponse.VisitEntry(visitId, UUID.randomUUID(), "Visita inicial",
                                Instant.parse("2030-01-10T10:00:00Z"), ScheduledVisitStatus.REALIZADA,
                                List.of(result)))));

        mvc.perform(get(URL, studyId, participantId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.participantId").value(participantId.toString()))
                .andExpect(jsonPath("$.studyId").value(studyId.toString()))
                .andExpect(jsonPath("$.visits.length()").value(1))
                .andExpect(jsonPath("$.visits[0].scheduledVisitId").value(visitId.toString()))
                .andExpect(jsonPath("$.visits[0].plannedVisitName").value("Visita inicial"))
                .andExpect(jsonPath("$.visits[0].status").value("REALIZADA"))
                .andExpect(jsonPath("$.visits[0].results[0].resultValue").value("120/80 (fictício)"))
                .andExpect(jsonPath("$.visits[0].results[0].activityName").value("Aferir pressão"));
    }

    @Test
    void participantWithoutVisitsReturnsEmptyVisitList() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        when(participantHistoryService.getHistory(studyId, participantId))
                .thenReturn(new ParticipantHistoryResponse(participantId, studyId, List.of()));

        mvc.perform(get(URL, studyId, participantId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visits.length()").value(0));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotReadParticipantHistory(Role role) throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(participantHistoryService);
    }

    @Test
    void withoutTokenCannotReadParticipantHistory() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID())).andExpect(status().isUnauthorized());

        verifyNoInteractions(participantHistoryService);
    }

    @Test
    void participantOutsideTheStudyReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        when(participantHistoryService.getHistory(studyId, participantId))
                .thenThrow(new ResourceNotFoundException("Participante não incluído neste estudo"));

        mvc.perform(get(URL, studyId, participantId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Participante não incluído neste estudo"));
    }

    @Test
    void invalidParticipantIdentifierReturns400() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), "nao-e-uuid").header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(participantHistoryService);
    }
}
