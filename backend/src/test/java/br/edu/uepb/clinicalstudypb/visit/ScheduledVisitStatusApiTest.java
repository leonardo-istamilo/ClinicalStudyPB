package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF13: COORDENADOR registra a situação; PESQUISADOR e COORDENADOR consultam o histórico. */
@ApiSliceTest
class ScheduledVisitStatusApiTest extends AbstractApiTest {

    private static final String STATUS_URL = "/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/status";
    private static final String HISTORY_URL = STATUS_URL + "-history";

    private static ScheduledVisitResponse response(UUID id, UUID studyId, ScheduledVisitStatus status) {
        return new ScheduledVisitResponse(id, studyId, UUID.randomUUID(), UUID.randomUUID(), "Visita inicial",
                Instant.parse("2030-01-15T14:00:00Z"), status, Instant.parse("2026-11-14T10:00:00Z"));
    }

    @ParameterizedTest
    @EnumSource(value = ScheduledVisitStatus.class, names = {"REALIZADA", "AUSENTE", "CANCELADA"})
    void coordinatorCanRegisterVisitStatus(ScheduledVisitStatus target) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(scheduledVisitStatusService.change(
                eq(studyId), eq(visitId), eq(target), eq(TestData.email(Role.COORDENADOR))))
                .thenReturn(response(visitId, studyId, target));

        mvc.perform(patch(STATUS_URL, studyId, visitId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"" + target + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(visitId.toString()))
                .andExpect(jsonPath("$.status").value(target.name()));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "ADMIN", "PARTICIPANTE"})
    void otherRolesCannotRegisterVisitStatus(Role role) throws Exception {
        mvc.perform(patch(STATUS_URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"REALIZADA\"}"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(scheduledVisitStatusService);
    }

    @Test
    void withoutTokenCannotRegisterVisitStatus() throws Exception {
        mvc.perform(patch(STATUS_URL, UUID.randomUUID(), UUID.randomUUID())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"REALIZADA\"}"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(scheduledVisitStatusService);
    }

    @Test
    void missingStatusReturns400() throws Exception {
        mvc.perform(patch(STATUS_URL, UUID.randomUUID(), UUID.randomUUID())
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.status").value("Nova situação é obrigatória"));

        verifyNoInteractions(scheduledVisitStatusService);
    }

    @Test
    void unknownStatusReturns400() throws Exception {
        mvc.perform(patch(STATUS_URL, UUID.randomUUID(), UUID.randomUUID())
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"EM_ANDAMENTO\"}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(scheduledVisitStatusService);
    }

    @Test
    void invalidTransitionReturns409() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(scheduledVisitStatusService.change(eq(studyId), eq(visitId), eq(ScheduledVisitStatus.CANCELADA),
                eq(TestData.email(Role.COORDENADOR))))
                .thenThrow(new ConflictException("A visita está REALIZADA e não pode mudar de situação"));

        mvc.perform(patch(STATUS_URL, studyId, visitId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"CANCELADA\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("A visita está REALIZADA e não pode mudar de situação"));
    }

    @Test
    void statusChangeOfUnknownScheduleReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(scheduledVisitStatusService.change(eq(studyId), eq(visitId), eq(ScheduledVisitStatus.AUSENTE),
                eq(TestData.email(Role.COORDENADOR))))
                .thenThrow(new ResourceNotFoundException("Agendamento não encontrado"));

        mvc.perform(patch(STATUS_URL, studyId, visitId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"AUSENTE\"}"))
                .andExpect(status().isNotFound());
    }

    // ---------- histórico ----------

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void researcherAndCoordinatorCanReadStatusHistory(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();
        when(scheduledVisitStatusService.history(studyId, visitId)).thenReturn(List.of(
                new VisitStatusHistoryResponse(UUID.randomUUID(), ScheduledVisitStatus.AGENDADA,
                        ScheduledVisitStatus.REALIZADA, actorId, "Coordenador fictício",
                        Instant.parse("2030-01-15T15:00:00Z"))));

        mvc.perform(get(HISTORY_URL, studyId, visitId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].previousStatus").value("AGENDADA"))
                .andExpect(jsonPath("$[0].newStatus").value("REALIZADA"))
                .andExpect(jsonPath("$[0].changedById").value(actorId.toString()))
                .andExpect(jsonPath("$[0].changedAt").value("2030-01-15T15:00:00Z"));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotReadStatusHistory(Role role) throws Exception {
        mvc.perform(get(HISTORY_URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(scheduledVisitStatusService);
    }

    @Test
    void statusHistoryOfUnknownScheduleReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(scheduledVisitStatusService.history(studyId, visitId))
                .thenThrow(new ResourceNotFoundException("Agendamento não encontrado"));

        mvc.perform(get(HISTORY_URL, studyId, visitId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound());
    }
}
