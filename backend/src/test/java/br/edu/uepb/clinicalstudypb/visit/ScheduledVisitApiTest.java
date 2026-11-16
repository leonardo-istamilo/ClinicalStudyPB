package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.BusinessException;
import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;
import org.springframework.http.MediaType;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * RF12: COORDENADOR agenda e altera; PESQUISADOR e COORDENADOR consultam;
 * demais perfis e anônimos são barrados. Serviço mockado, segurança e validação reais.
 */
@ApiSliceTest
class ScheduledVisitApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/scheduled-visits";
    private static final String ITEM_URL = URL + "/{scheduledVisitId}";
    private static final Instant STORED_AT = Instant.parse("2030-01-15T14:00:00Z");

    private static Instant inOneWeek() {
        return Instant.now().plus(7, ChronoUnit.DAYS).truncatedTo(ChronoUnit.SECONDS);
    }

    private static Instant yesterday() {
        return Instant.now().minus(1, ChronoUnit.DAYS).truncatedTo(ChronoUnit.SECONDS);
    }

    private static String body(UUID participantId, UUID plannedVisitId, Instant scheduledAt) {
        return "{\"includedParticipantId\":\"" + participantId + "\",\"plannedVisitId\":\"" + plannedVisitId
                + "\",\"scheduledAt\":\"" + scheduledAt + "\"}";
    }

    private static ScheduledVisitResponse response(UUID studyId, UUID participantId, UUID plannedVisitId,
                                                   ScheduledVisitStatus status) {
        return new ScheduledVisitResponse(UUID.randomUUID(), studyId, participantId, plannedVisitId,
                "Visita inicial", STORED_AT, status, Instant.parse("2026-11-14T10:00:00Z"));
    }

    // ---------- POST ----------

    @Test
    void coordinatorCanScheduleVisit() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        UUID plannedVisitId = UUID.randomUUID();
        Instant scheduledAt = inOneWeek();
        ScheduledVisitResponse created = response(studyId, participantId, plannedVisitId, ScheduledVisitStatus.AGENDADA);
        when(scheduledVisitService.create(eq(studyId), any(ScheduledVisitRequest.class))).thenReturn(created);

        mvc.perform(post(URL, studyId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(body(participantId, plannedVisitId, scheduledAt)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(created.id().toString()))
                .andExpect(jsonPath("$.studyId").value(studyId.toString()))
                .andExpect(jsonPath("$.includedParticipantId").value(participantId.toString()))
                .andExpect(jsonPath("$.plannedVisitId").value(plannedVisitId.toString()))
                .andExpect(jsonPath("$.plannedVisitName").value("Visita inicial"))
                .andExpect(jsonPath("$.scheduledAt").value("2030-01-15T14:00:00Z"))
                .andExpect(jsonPath("$.status").value("AGENDADA"));

        ArgumentCaptor<ScheduledVisitRequest> captor = ArgumentCaptor.forClass(ScheduledVisitRequest.class);
        verify(scheduledVisitService).create(eq(studyId), captor.capture());
        assertThat(captor.getValue().includedParticipantId()).isEqualTo(participantId);
        assertThat(captor.getValue().plannedVisitId()).isEqualTo(plannedVisitId);
        assertThat(captor.getValue().scheduledAt()).isEqualTo(scheduledAt);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "ADMIN", "PARTICIPANTE"})
    void otherRolesCannotScheduleVisit(Role role) throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).header("Authorization", bearer(role))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isForbidden());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void withoutTokenCannotScheduleVisit() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void emptyBodyReportsRequiredFields() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.details.includedParticipantId").value("Participante incluído é obrigatório"))
                .andExpect(jsonPath("$.details.plannedVisitId").value("Visita prevista é obrigatória"))
                .andExpect(jsonPath("$.details.scheduledAt").value("Data e hora do agendamento são obrigatórias"));

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void pastDateIsRejectedWithFieldError() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID()).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), yesterday())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.scheduledAt").value("Data e hora do agendamento devem ser futuras"));

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void malformedDateIsRejected() throws Exception {
        String malformed = "{\"includedParticipantId\":\"" + UUID.randomUUID() + "\",\"plannedVisitId\":\""
                + UUID.randomUUID() + "\",\"scheduledAt\":\"amanha as 10h\"}";

        mvc.perform(post(URL, UUID.randomUUID()).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(malformed))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void invalidParticipantIdentifierIsRejected() throws Exception {
        String invalid = "{\"includedParticipantId\":\"nao-e-uuid\",\"plannedVisitId\":\"" + UUID.randomUUID()
                + "\",\"scheduledAt\":\"" + inOneWeek() + "\"}";

        mvc.perform(post(URL, UUID.randomUUID()).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(invalid))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void invalidStudyIdentifierInPathReturns400() throws Exception {
        mvc.perform(post(URL, "nao-e-uuid").header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void unknownStudyParticipantOrVisitReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(scheduledVisitService.create(eq(studyId), any(ScheduledVisitRequest.class)))
                .thenThrow(new ResourceNotFoundException("Participante não incluído neste estudo"));

        mvc.perform(post(URL, studyId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Participante não incluído neste estudo"));
    }

    @Test
    void duplicateScheduleReturns409() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(scheduledVisitService.create(eq(studyId), any(ScheduledVisitRequest.class)))
                .thenThrow(new ConflictException("Já existe agendamento para este participante e visita prevista"));

        mvc.perform(post(URL, studyId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    // ---------- GET ----------

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"COORDENADOR", "PESQUISADOR"})
    void coordinatorAndResearcherCanListSchedules(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        when(scheduledVisitService.list(studyId)).thenReturn(List.of(
                response(studyId, participantId, UUID.randomUUID(), ScheduledVisitStatus.AGENDADA),
                response(studyId, participantId, UUID.randomUUID(), ScheduledVisitStatus.REALIZADA)));

        mvc.perform(get(URL, studyId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].status").value("AGENDADA"))
                .andExpect(jsonPath("$[0].plannedVisitName").value("Visita inicial"))
                .andExpect(jsonPath("$[1].status").value("REALIZADA"));
    }

    @Test
    void studyWithoutSchedulesReturnsEmptyList() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(scheduledVisitService.list(studyId)).thenReturn(List.of());

        mvc.perform(get(URL, studyId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotListSchedules(Role role) throws Exception {
        mvc.perform(get(URL, UUID.randomUUID()).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void withoutTokenCannotListSchedules() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID())).andExpect(status().isUnauthorized());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void listOfMissingStudyReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(scheduledVisitService.list(studyId)).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(get(URL, studyId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Estudo não encontrado"));
    }

    // ---------- PUT ----------

    @Test
    void coordinatorCanUpdateSchedule() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID participantId = UUID.randomUUID();
        UUID plannedVisitId = UUID.randomUUID();
        ScheduledVisitResponse updated = response(studyId, participantId, plannedVisitId, ScheduledVisitStatus.AGENDADA);
        Instant newDate = inOneWeek();
        when(scheduledVisitService.update(eq(studyId), eq(updated.id()), any(ScheduledVisitRequest.class)))
                .thenReturn(updated);

        mvc.perform(put(ITEM_URL, studyId, updated.id()).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(body(participantId, plannedVisitId, newDate)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(updated.id().toString()));

        ArgumentCaptor<ScheduledVisitRequest> captor = ArgumentCaptor.forClass(ScheduledVisitRequest.class);
        verify(scheduledVisitService).update(eq(studyId), eq(updated.id()), captor.capture());
        assertThat(captor.getValue().scheduledAt()).isEqualTo(newDate);
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "ADMIN", "PARTICIPANTE"})
    void otherRolesCannotUpdateSchedule(Role role) throws Exception {
        mvc.perform(put(ITEM_URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isForbidden());

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void updateRejectsPastDate() throws Exception {
        mvc.perform(put(ITEM_URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), yesterday())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.scheduledAt").value("Data e hora do agendamento devem ser futuras"));

        verifyNoInteractions(scheduledVisitService);
    }

    @Test
    void updateOfNonAgendadaVisitReturns422() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(scheduledVisitService.update(eq(studyId), eq(scheduledVisitId), any(ScheduledVisitRequest.class)))
                .thenThrow(new BusinessException("Somente visitas AGENDADA podem ser alteradas"));

        mvc.perform(put(ITEM_URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422));
    }

    @Test
    void updateOfUnknownScheduleReturns404() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(scheduledVisitService.update(eq(studyId), eq(scheduledVisitId), any(ScheduledVisitRequest.class)))
                .thenThrow(new ResourceNotFoundException("Agendamento não encontrado"));

        mvc.perform(put(ITEM_URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), UUID.randomUUID(), inOneWeek())))
                .andExpect(status().isNotFound());
    }
}
