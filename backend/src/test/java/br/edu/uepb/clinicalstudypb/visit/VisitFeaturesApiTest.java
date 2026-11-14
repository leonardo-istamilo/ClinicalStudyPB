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
class VisitFeaturesApiTest extends AbstractApiTest {
    @Test void statusTransitionAndHistoryAreExposedWithRoleProtection() throws Exception {
        UUID studyId = UUID.randomUUID(), visitId = UUID.randomUUID();
        ScheduledVisitResponse response = new ScheduledVisitResponse(visitId, studyId, UUID.randomUUID(),
                UUID.randomUUID(), "Visita", Instant.parse("2026-11-10T10:00:00Z"),
                ScheduledVisitStatus.REALIZADA, Instant.parse("2026-11-01T10:00:00Z"));
        when(scheduledVisitStatusService.change(eq(studyId), eq(visitId), any())).thenReturn(response);
        when(scheduledVisitStatusService.history(studyId, visitId)).thenReturn(List.of());
        String base = "/api/studies/" + studyId + "/scheduled-visits/" + visitId;
        mvc.perform(patch(base + "/status").header("Authorization", bearer(Role.PESQUISADOR))
                .contentType(MediaType.APPLICATION_JSON).content("{\\"status\\":\\"REALIZADA\\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REALIZADA"));
        mvc.perform(get(base + "/status-history").header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk()).andExpect(jsonPath("$").isArray());
        mvc.perform(patch(base + "/status").header("Authorization", bearer(Role.PARTICIPANTE))
                .contentType(MediaType.APPLICATION_JSON).content("{\\"status\\":\\"REALIZADA\\"}"))
                .andExpect(status().isForbidden());
    }

    @Test void evaluationResultsAndParticipantHistoryAreExposed() throws Exception {
        UUID studyId = UUID.randomUUID(), scheduleId = UUID.randomUUID(), participantId = UUID.randomUUID();
        VisitEvaluationResultResponse result = new VisitEvaluationResultResponse(UUID.randomUUID(), scheduleId,
                UUID.randomUUID(), "Aferir pressão", UUID.randomUUID(), "120/80", "", Instant.now());
        when(visitEvaluationResultService.create(eq(studyId), eq(scheduleId), any())).thenReturn(result);
        when(visitEvaluationResultService.list(studyId, scheduleId)).thenReturn(List.of(result));
        when(participantHistoryService.getHistory(studyId, participantId))
                .thenReturn(new ParticipantHistoryResponse(participantId, studyId, List.of()));
        String results = "/api/studies/" + studyId + "/scheduled-visits/" + scheduleId + "/results";
        mvc.perform(post(results).header("Authorization", bearer(Role.PESQUISADOR))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\\"visitActivityId\\":\\""+result.visitActivityId()+"\\","
                        + "\\"resultValue\\":\\"120/80\\"}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.resultValue").value("120/80"));
        mvc.perform(get(results).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].activityName").value("Aferir pressão"));
        mvc.perform(get("/api/studies/" + studyId + "/included-participants/" + participantId + "/history")
                .header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.participantId").value(participantId.toString()));
    }
}
