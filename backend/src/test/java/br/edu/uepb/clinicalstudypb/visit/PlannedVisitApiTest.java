package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.exception.ConflictException;
import br.edu.uepb.clinicalstudypb.exception.ResourceNotFoundException;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.ApiSliceTest;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ApiSliceTest
class PlannedVisitApiTest extends AbstractApiTest {

    private static final String VISITS_URL = "/api/studies/{studyId}/visits";
    private static final String ACTIVITIES_URL = VISITS_URL + "/{visitId}/activities";

    private PlannedVisitRequest visitRequest() {
        return new PlannedVisitRequest("Avaliação inicial", 1, 0,
                "Coleta de dados iniciais", 0, 0);
    }

    private PlannedVisitResponse visit(UUID studyId) {
        return new PlannedVisitResponse(UUID.randomUUID(), studyId, "Avaliação inicial", 1, 0,
                "Coleta de dados iniciais", 0, 0, Instant.parse("2026-11-08T10:00:00Z"), List.of());
    }

    private VisitActivityRequest activityRequest() {
        return new VisitActivityRequest("Aferir pressão", "Registro fictício", 1);
    }

    private VisitActivityResponse activity(UUID studyId, UUID visitId) {
        return new VisitActivityResponse(UUID.randomUUID(), studyId, visitId, "Aferir pressão",
                "Registro fictício", 1, Instant.parse("2026-11-08T10:00:00Z"));
    }

    @Test
    void researcherCanCreateListAndUpdateVisitsAndActivities() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        UUID activityId = UUID.randomUUID();
        PlannedVisitResponse visit = visit(studyId);
        VisitActivityResponse activity = activity(studyId, visitId);
        when(plannedVisitService.create(eq(studyId), any())).thenReturn(visit);
        when(plannedVisitService.list(studyId)).thenReturn(List.of(visit));
        when(plannedVisitService.update(eq(studyId), eq(visit.id()), any())).thenReturn(visit);
        when(visitActivityService.create(eq(studyId), eq(visitId), any())).thenReturn(activity);
        when(visitActivityService.list(studyId, visitId)).thenReturn(List.of(activity));
        when(visitActivityService.update(eq(studyId), eq(visitId), eq(activityId), any())).thenReturn(activity);
        String token = bearer(Role.PESQUISADOR);

        mvc.perform(post(VISITS_URL, studyId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(visitRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Avaliação inicial"))
                .andExpect(jsonPath("$.day").value(0));
        mvc.perform(get(VISITS_URL, studyId).header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].activities").isArray());
        mvc.perform(put(VISITS_URL + "/{visitId}", studyId, visit.id()).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(visitRequest())))
                .andExpect(status().isOk());

        mvc.perform(post(ACTIVITIES_URL, studyId, visitId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(activityRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Aferir pressão"));
        mvc.perform(get(ACTIVITIES_URL, studyId, visitId).header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].order").value(1));
        mvc.perform(put(ACTIVITIES_URL + "/{activityId}", studyId, visitId, activityId)
                        .header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                        .content(json(activityRequest())))
                .andExpect(status().isOk());
    }

    @Test
    void coordinatorCanReadButCannotWriteVisitsOrActivities() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        String token = bearer(Role.COORDENADOR);
        when(plannedVisitService.list(studyId)).thenReturn(List.of(visit(studyId)));
        when(visitActivityService.list(studyId, visitId)).thenReturn(List.of(activity(studyId, visitId)));

        mvc.perform(get(VISITS_URL, studyId).header("Authorization", token)).andExpect(status().isOk());
        mvc.perform(get(ACTIVITIES_URL, studyId, visitId).header("Authorization", token))
                .andExpect(status().isOk());
        mvc.perform(post(VISITS_URL, studyId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(visitRequest())))
                .andExpect(status().isForbidden());
        mvc.perform(post(ACTIVITIES_URL, studyId, visitId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(activityRequest())))
                .andExpect(status().isForbidden());

        verify(plannedVisitService, never()).create(any(), any());
        verify(visitActivityService, never()).create(any(), any(), any());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotReadOrWrite(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        String token = bearer(role);

        mvc.perform(get(VISITS_URL, studyId).header("Authorization", token)).andExpect(status().isForbidden());
        mvc.perform(get(ACTIVITIES_URL, studyId, visitId).header("Authorization", token))
                .andExpect(status().isForbidden());
        mvc.perform(post(VISITS_URL, studyId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(visitRequest())))
                .andExpect(status().isForbidden());
        mvc.perform(post(ACTIVITIES_URL, studyId, visitId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(json(activityRequest())))
                .andExpect(status().isForbidden());

        verifyNoInteractions(plannedVisitService, visitActivityService);
    }

    @Test
    void blankVisitAndActivityNamesAreRejected() throws Exception {
        String token = bearer(Role.PESQUISADOR);
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();

        mvc.perform(post(VISITS_URL, studyId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\" \",\"day\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.name").value("Nome da visita é obrigatório"));
        mvc.perform(post(ACTIVITIES_URL, studyId, visitId).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\" \",\"order\":1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.name").value("Nome da atividade é obrigatório"));

        verify(plannedVisitService, never()).create(any(), any());
        verify(visitActivityService, never()).create(any(), any(), any());
    }

    @ParameterizedTest
    @EnumSource(Role.class)
    void updatePermissionsAreCheckedForEveryRole(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        UUID activityId = UUID.randomUUID();
        boolean canWrite = role == Role.PESQUISADOR;
        if (canWrite) {
            when(plannedVisitService.update(eq(studyId), eq(visitId), any())).thenReturn(visit(studyId));
            when(visitActivityService.update(eq(studyId), eq(visitId), eq(activityId), any()))
                    .thenReturn(activity(studyId, visitId));
        }
        mvc.perform(put(VISITS_URL + "/{visitId}", studyId, visitId)
                        .header("Authorization", bearer(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(visitRequest())))
                .andExpect(status().is(canWrite ? 200 : 403));
        mvc.perform(put(ACTIVITIES_URL + "/{activityId}", studyId, visitId, activityId)
                        .header("Authorization", bearer(role)).contentType(MediaType.APPLICATION_JSON)
                        .content(json(activityRequest())))
                .andExpect(status().is(canWrite ? 200 : 403));
        if (!canWrite) verifyNoInteractions(plannedVisitService, visitActivityService);
    }

    @Test
    void anonymousCannotReadCreateOrUpdateVisitsAndActivities() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        UUID activityId = UUID.randomUUID();
        mvc.perform(get(VISITS_URL, studyId)).andExpect(status().isUnauthorized());
        mvc.perform(get(ACTIVITIES_URL, studyId, visitId)).andExpect(status().isUnauthorized());
        mvc.perform(post(VISITS_URL, studyId).contentType(MediaType.APPLICATION_JSON)
                .content(json(visitRequest()))).andExpect(status().isUnauthorized());
        mvc.perform(post(ACTIVITIES_URL, studyId, visitId).contentType(MediaType.APPLICATION_JSON)
                .content(json(activityRequest()))).andExpect(status().isUnauthorized());
        mvc.perform(put(VISITS_URL + "/{visitId}", studyId, visitId).contentType(MediaType.APPLICATION_JSON)
                .content(json(visitRequest()))).andExpect(status().isUnauthorized());
        mvc.perform(put(ACTIVITIES_URL + "/{activityId}", studyId, visitId, activityId)
                .contentType(MediaType.APPLICATION_JSON).content(json(activityRequest())))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(plannedVisitService, visitActivityService);
    }

    @Test
    void duplicateVisitOrderReturnsConflict() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(plannedVisitService.create(eq(studyId), any()))
                .thenThrow(new ConflictException("Já existe uma visita prevista com a ordem 1 neste estudo"));

        mvc.perform(post(VISITS_URL, studyId).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content(json(visitRequest())))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        "Já existe uma visita prevista com a ordem 1 neste estudo"));
    }

    @Test
    void missingStudyReturnsNotFound() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(plannedVisitService.list(studyId)).thenThrow(new ResourceNotFoundException("Estudo não encontrado"));

        mvc.perform(get(VISITS_URL, studyId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Estudo não encontrado"));
    }
}
