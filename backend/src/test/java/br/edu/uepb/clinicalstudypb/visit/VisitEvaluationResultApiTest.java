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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** RF14: PESQUISADOR registra; PESQUISADOR e COORDENADOR consultam; demais perfis e anônimos são barrados. */
@ApiSliceTest
class VisitEvaluationResultApiTest extends AbstractApiTest {

    private static final String URL = "/api/studies/{studyId}/scheduled-visits/{scheduledVisitId}/results";

    private static String body(UUID activityId, String value, String notes) {
        return "{\"visitActivityId\":\"" + activityId + "\",\"resultValue\":\"" + value + "\""
                + (notes == null ? "" : ",\"notes\":\"" + notes + "\"") + "}";
    }

    private static VisitEvaluationResultResponse response(UUID scheduledVisitId, UUID activityId, String value) {
        return new VisitEvaluationResultResponse(UUID.randomUUID(), scheduledVisitId, activityId, "Aferir pressão",
                UUID.randomUUID(), value, "Sem intercorrências (fictício)", Instant.parse("2030-01-15T15:00:00Z"));
    }

    // ---------- POST ----------

    @Test
    void researcherCanRegisterResult() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        UUID activityId = UUID.randomUUID();
        VisitEvaluationResultResponse created = response(scheduledVisitId, activityId, "120/80 (fictício)");
        when(visitEvaluationResultService.create(eq(studyId), eq(scheduledVisitId),
                any(VisitEvaluationResultRequest.class))).thenReturn(created);

        mvc.perform(post(URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(activityId, "120/80 (fictício)", "Sem intercorrências (fictício)")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(created.id().toString()))
                .andExpect(jsonPath("$.scheduledVisitId").value(scheduledVisitId.toString()))
                .andExpect(jsonPath("$.visitActivityId").value(activityId.toString()))
                .andExpect(jsonPath("$.activityName").value("Aferir pressão"))
                .andExpect(jsonPath("$.resultValue").value("120/80 (fictício)"))
                .andExpect(jsonPath("$.recordedAt").value("2030-01-15T15:00:00Z"));

        ArgumentCaptor<VisitEvaluationResultRequest> captor =
                ArgumentCaptor.forClass(VisitEvaluationResultRequest.class);
        verify(visitEvaluationResultService).create(eq(studyId), eq(scheduledVisitId), captor.capture());
        assertThat(captor.getValue().visitActivityId()).isEqualTo(activityId);
        assertThat(captor.getValue().resultValue()).isEqualTo("120/80 (fictício)");
        assertThat(captor.getValue().notes()).isEqualTo("Sem intercorrências (fictício)");
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"COORDENADOR", "ADMIN", "PARTICIPANTE"})
    void otherRolesCannotRegisterResult(Role role) throws Exception {
        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), "Normal (fictício)", null)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void withoutTokenCannotRegisterResult() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID()).contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), "Normal (fictício)", null)))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void emptyBodyReportsRequiredFields() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.visitActivityId").value("Atividade prevista é obrigatória"))
                .andExpect(jsonPath("$.details.resultValue").value("Resultado é obrigatório"));

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void blankResultIsRejected() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), "   ", null)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.resultValue").value("Resultado é obrigatório"));

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void tooLongResultAndNotesAreRejected() throws Exception {
        String tooLong = "x".repeat(1001);

        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), tooLong, tooLong)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.details.resultValue").value("Resultado deve ter no máximo 1000 caracteres"))
                .andExpect(jsonPath("$.details.notes").value("Observações devem ter no máximo 1000 caracteres"));

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void invalidActivityIdentifierIsRejected() throws Exception {
        mvc.perform(post(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"visitActivityId\":\"nao-e-uuid\",\"resultValue\":\"Normal (fictício)\"}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void visitNotCarriedOutReturns422() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(visitEvaluationResultService.create(eq(studyId), eq(scheduledVisitId),
                any(VisitEvaluationResultRequest.class)))
                .thenThrow(new BusinessException("Resultados só podem ser registrados para visitas REALIZADA"));

        mvc.perform(post(URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), "Normal (fictício)", null)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422));
    }

    @Test
    void duplicateResultReturns409() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(visitEvaluationResultService.create(eq(studyId), eq(scheduledVisitId),
                any(VisitEvaluationResultRequest.class)))
                .thenThrow(new ConflictException("Já existe resultado registrado para esta atividade neste agendamento"));

        mvc.perform(post(URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), "Normal (fictício)", null)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void unknownScheduleOrActivityReturns404OnRegister() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(visitEvaluationResultService.create(eq(studyId), eq(scheduledVisitId),
                any(VisitEvaluationResultRequest.class)))
                .thenThrow(new ResourceNotFoundException("Atividade não pertence à visita prevista do agendamento"));

        mvc.perform(post(URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.PESQUISADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body(UUID.randomUUID(), "Normal (fictício)", null)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Atividade não pertence à visita prevista do agendamento"));
    }

    // ---------- GET ----------

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void researcherAndCoordinatorCanListResults(Role role) throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(visitEvaluationResultService.list(studyId, scheduledVisitId)).thenReturn(List.of(
                response(scheduledVisitId, UUID.randomUUID(), "Resultado B (fictício)"),
                response(scheduledVisitId, UUID.randomUUID(), "Resultado A (fictício)")));

        mvc.perform(get(URL, studyId, scheduledVisitId).header("Authorization", bearer(role)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].resultValue").value("Resultado B (fictício)"))
                .andExpect(jsonPath("$[1].resultValue").value("Resultado A (fictício)"));
    }

    @Test
    void scheduleWithoutResultsReturnsEmptyList() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(visitEvaluationResultService.list(studyId, scheduledVisitId)).thenReturn(List.of());

        mvc.perform(get(URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void otherRolesCannotListResults(Role role) throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID()).header("Authorization", bearer(role)))
                .andExpect(status().isForbidden());

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void withoutTokenCannotListResults() throws Exception {
        mvc.perform(get(URL, UUID.randomUUID(), UUID.randomUUID())).andExpect(status().isUnauthorized());

        verifyNoInteractions(visitEvaluationResultService);
    }

    @Test
    void unknownScheduleReturns404OnList() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID scheduledVisitId = UUID.randomUUID();
        when(visitEvaluationResultService.list(studyId, scheduledVisitId))
                .thenThrow(new ResourceNotFoundException("Agendamento não encontrado"));

        mvc.perform(get(URL, studyId, scheduledVisitId).header("Authorization", bearer(Role.PESQUISADOR)))
                .andExpect(status().isNotFound());
    }
}
