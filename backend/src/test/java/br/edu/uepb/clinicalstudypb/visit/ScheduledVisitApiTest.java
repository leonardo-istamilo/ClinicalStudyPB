package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ApiSliceTest
class ScheduledVisitApiTest extends AbstractApiTest {
    private static final String BASE = "/api/studies/{studyId}/scheduled-visits";

    @Test
    void researcherCanCreateAndConsultScheduledVisits() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        UUID plannedVisitId = UUID.randomUUID();
        UUID scheduleId = UUID.randomUUID();
        ScheduledVisitResponse response = new ScheduledVisitResponse(scheduleId, studyId, participantId,
                plannedVisitId, "Visita inicial", Instant.parse("2026-11-10T10:00:00Z"),
                ScheduledVisitStatus.AGENDADA, Instant.parse("2026-11-01T10:00:00Z"));
        when(scheduledVisitService.create(eq(studyId), any())).thenReturn(response);
        when(scheduledVisitService.list(studyId)).thenReturn(List.of(response));
        String body = "{\\"includedParticipantId\\":\\""+participantId+"\\","
                + "\\"plannedVisitId\\":\\""+plannedVisitId+"\\","
                + "\\"scheduledAt\\":\\"2026-11-10T10:00:00Z\\"}";
        mvc.perform(post(BASE, studyId).header("Authorization", bearer(Role.PESQUISADOR))
                .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("AGENDADA"));
        mvc.perform(get(BASE, studyId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].plannedVisitName").value("Visita inicial"));
    }

    @Test
    void coordinatorCannotCreateAndParticipantCannotConsult() throws Exception {
        UUID studyId = UUID.randomUUID();
        String body = "{\\"includedParticipantId\\":\\""+UUID.randomUUID()+"\\","
                + "\\"plannedVisitId\\":\\""+UUID.randomUUID()+"\\","
                + "\\"scheduledAt\\":\\"2026-11-10T10:00:00Z\\"}";
        mvc.perform(post(BASE, studyId).header("Authorization", bearer(Role.COORDENADOR))
                .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
        mvc.perform(get(BASE, studyId).header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isForbidden());
        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void requiredFieldsAreValidated() throws Exception {
        mvc.perform(post(BASE, UUID.randomUUID()).header("Authorization", bearer(Role.PESQUISADOR))
                .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(scheduledVisitService);
    }
}
