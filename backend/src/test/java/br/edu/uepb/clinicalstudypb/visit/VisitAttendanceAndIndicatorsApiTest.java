package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.report.StudyIndicatorsController;
import br.edu.uepb.clinicalstudypb.report.StudyIndicatorsResponse;
import br.edu.uepb.clinicalstudypb.report.StudyIndicatorsService;
import br.edu.uepb.clinicalstudypb.security.JwtAuthenticationFilter;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.security.RestSecurityErrorHandler;
import br.edu.uepb.clinicalstudypb.security.SecurityConfig;
import br.edu.uepb.clinicalstudypb.support.AbstractApiTest;
import br.edu.uepb.clinicalstudypb.support.TestData;
import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {VisitAttendanceController.class, StudyIndicatorsController.class})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, RestSecurityErrorHandler.class, JwtService.class})
@TestPropertySource(properties = {
        "app.jwt.secret=segredo-de-teste-com-mais-de-32-caracteres-ok",
        "app.jwt.expiration-minutes=60",
        "app.cors.allowed-origins=http://localhost:5173"
})
class VisitAttendanceAndIndicatorsApiTest extends AbstractApiTest {

    @MockBean VisitAttendanceService attendanceService;
    @MockBean StudyIndicatorsService indicatorsService;

    @Test
    void staffCanListStudyConfirmationsButParticipantCannot() throws Exception {
        UUID studyId = UUID.randomUUID();
        UUID visitId = UUID.randomUUID();
        when(attendanceService.listStudyConfirmations(eq(studyId), any()))
                .thenReturn(List.of(new VisitConfirmationResponse(UUID.randomUUID(), visitId, studyId,
                        UUID.randomUUID(), null, Instant.now(), UUID.randomUUID())));
        for (Role role : List.of(Role.COORDENADOR, Role.PESQUISADOR, Role.ADMIN)) {
            mvc.perform(get("/api/studies/{studyId}/visit-confirmations", studyId)
                            .header("Authorization", bearer(role)))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].scheduledVisitId").value(visitId.toString()))
                    .andExpect(jsonPath("$[0].studyId").value(studyId.toString()));
        }
        mvc.perform(get("/api/studies/{studyId}/visit-confirmations", studyId)
                        .header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/studies/{studyId}/visit-confirmations", studyId))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void confirmationListingReturnsForbiddenForUnlinkedStaff() throws Exception {
        UUID studyId = UUID.randomUUID();
        when(attendanceService.listStudyConfirmations(eq(studyId), any()))
                .thenThrow(new org.springframework.security.access.AccessDeniedException("Sem vínculo"));
        mvc.perform(get("/api/studies/{studyId}/visit-confirmations", studyId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isForbidden());
    }

    @Test
    void participantCanConfirmVisitAndCoordinatorCannot() throws Exception {
        UUID visitId = UUID.randomUUID();
        String email = TestData.email(Role.PARTICIPANTE);
        when(attendanceService.confirmAttendance(eq(visitId), any(), eq(email)))
                .thenReturn(new VisitConfirmationResponse(UUID.randomUUID(), visitId, UUID.randomUUID(),
                        UUID.randomUUID(), "Ok", Instant.now(), UUID.randomUUID()));

        mvc.perform(post("/api/me/visits/{id}/confirmation", visitId)
                        .header("Authorization", bearer(Role.PARTICIPANTE))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("note", "Ok"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.scheduledVisitId").value(visitId.toString()));

        mvc.perform(post("/api/me/visits/{id}/confirmation", visitId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isForbidden());
    }

    @Test
    void participantCanRequestAndListReschedulesAndCoordinatorCanProcess() throws Exception {
        UUID visitId = UUID.randomUUID();
        UUID studyId = UUID.randomUUID();
        UUID requestId = UUID.randomUUID();
        Instant future = Instant.now().plus(5, ChronoUnit.DAYS).truncatedTo(ChronoUnit.SECONDS);
        String email = TestData.email(Role.PARTICIPANTE);

        VisitRescheduleRequestResponse dto = new VisitRescheduleRequestResponse(requestId, studyId, visitId,
                UUID.randomUUID(), "CAND-01", "Visita 1", future.minus(2, ChronoUnit.DAYS),
                future, "Motivo", RescheduleRequestStatus.PENDENTE, Instant.now(), UUID.randomUUID(),
                null, null, null);

        when(attendanceService.requestReschedule(eq(visitId), any(), eq(email))).thenReturn(dto);
        when(attendanceService.listMyRescheduleRequests(eq(email), eq(null))).thenReturn(List.of(dto));
        when(attendanceService.processRescheduleRequest(eq(studyId), eq(requestId), any(), any()))
                .thenReturn(new VisitRescheduleRequestResponse(requestId, studyId, visitId,
                        UUID.randomUUID(), "CAND-01", "Visita 1", future,
                        future, "Motivo", RescheduleRequestStatus.APROVADA, Instant.now(), UUID.randomUUID(),
                        Instant.now(), UUID.randomUUID(), "Aprovado"));

        mvc.perform(post("/api/me/visits/{id}/reschedule-requests", visitId)
                        .header("Authorization", bearer(Role.PARTICIPANTE))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("proposedAt", future.toString(), "reason", "Motivo"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDENTE"));

        mvc.perform(get("/api/me/reschedule-requests")
                        .header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        mvc.perform(patch("/api/studies/{studyId}/reschedule-requests/{requestId}/process", studyId, requestId)
                        .header("Authorization", bearer(Role.COORDENADOR))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("decision", "APROVAR", "decisionNote", "Aprovado"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APROVADA"));
    }

    @Test
    void coordinatorAndResearcherCanReadStudyIndicatorsWhileParticipantIsForbidden() throws Exception {
        UUID studyId = UUID.randomUUID();
        StudyIndicatorsResponse payload = new StudyIndicatorsResponse(
                studyId,
                Instant.now(),
                new StudyIndicatorsResponse.CandidateIndicators(0, Map.of()),
                new StudyIndicatorsResponse.ParticipantIndicators(10, 0, 0, 0, 10, 0.0),
                new StudyIndicatorsResponse.VisitIndicators(0, 0, 0, 0, 0, 0.0, Map.of()));

        when(indicatorsService.getIndicators(eq(studyId), any())).thenReturn(payload);

        mvc.perform(get("/api/studies/{studyId}/indicators", studyId)
                        .header("Authorization", bearer(Role.COORDENADOR)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studyId").value(studyId.toString()))
                .andExpect(jsonPath("$.participants.remainingSlots").value(10));

        mvc.perform(get("/api/studies/{studyId}/indicators", studyId)
                        .header("Authorization", bearer(Role.PARTICIPANTE)))
                .andExpect(status().isForbidden());
    }
}