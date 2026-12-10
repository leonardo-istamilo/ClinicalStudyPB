package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import br.edu.uepb.clinicalstudypb.visit.ScheduledVisitStatus;
import br.edu.uepb.clinicalstudypb.visit.VisitEvaluationResultRequest;
import br.edu.uepb.clinicalstudypb.visit.VisitQaDatabaseSupport;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Task 3855 / RF16: transações HTTP concluídas e leituras independentes no PostgreSQL QA. */
@EnabledIfEnvironmentVariable(named = "RUN_RF16_DB_TESTS", matches = "true")
class ParticipantWithdrawalHttpPersistenceTest extends VisitQaDatabaseSupport {
    private static final String URL = "/api/studies/{study}/included-participants/{participant}/withdrawal";
    private static final String VISITS = "/api/studies/{study}/scheduled-visits";
    private static final String HISTORY = "/api/studies/{study}/included-participants/{participant}/history";
    private static final String OWN_REQUESTS = "/api/participant/studies/{study}/withdrawal-requests";
    private static final String STAFF_REQUESTS = "/api/studies/{study}/withdrawal-requests";

    private JsonNode withdraw(UUID study, UUID participant, User coordinator, String reason) throws Exception {
        return json.readTree(mvc.perform(post(URL, study, participant).header("Authorization", bearer(coordinator))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("reason", reason))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
    }

    private JsonNode history(UUID study, UUID participant, User researcher) throws Exception {
        return json.readTree(mvc.perform(get(HISTORY, study, participant).header("Authorization", bearer(researcher)))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
    }

    private List<Map<String, Object>> withdrawalRow(UUID participant) {
        return jdbc.queryForList("select id, included_at, withdrawn_at, withdrawal_reason, withdrawn_by_id from included_participants where id = ?", participant);
    }

    @Test
    void persistsWithdrawalCancelsOnlyPendingVisitsAndPreservesAllPreviousData() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var coordinator = user(Role.COORDENADOR);
        var study = study(researcher);
        grant(study, coordinator);
        var participant = participant(study);
        var otherParticipant = participant(study);
        var performed = visit(study, participant, 1, ScheduledVisitStatus.REALIZADA, "2026-11-01T10:00:00Z");
        var absent = visit(study, participant, 2, ScheduledVisitStatus.AUSENTE, "2026-11-02T10:00:00Z");
        var cancelled = visit(study, participant, 3, ScheduledVisitStatus.CANCELADA, "2026-11-03T10:00:00Z");
        var pendingA = visit(study, participant, 4, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");
        var pendingB = visit(study, participant, 5, ScheduledVisitStatus.AGENDADA, "2030-01-02T10:00:00Z");
        var other = visit(study, otherParticipant, 6, ScheduledVisitStatus.AGENDADA, "2030-01-03T10:00:00Z");
        for (var oldVisit : List.of(performed, absent, cancelled)) {
            jdbc.update("insert into visit_status_history(id, scheduled_visit_id, previous_status, new_status, changed_by_id, changed_at) values (?, ?, 'AGENDADA', ?, ?, ?::timestamptz)",
                    UUID.randomUUID(), oldVisit.getId(), oldVisit.getStatus().name(), coordinator.getId(), "2026-11-03T12:00:00Z");
        }
        var activity = activity(performed, 1);
        mvc.perform(post(VISITS + "/{visit}/results", study.getId(), performed.getId())
                        .header("Authorization", bearer(researcher)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(new VisitEvaluationResultRequest(activity.getId(),
                                "120/80 fictício QA 3855", "Observação anterior à retirada"))))
                .andExpect(status().isCreated());
        var resultsBefore = jdbc.queryForList("select * from visit_evaluation_results where scheduled_visit_id = ?", performed.getId());
        var auditsBefore = jdbc.queryForList("select * from visit_status_history where scheduled_visit_id in (?, ?, ?)",
                performed.getId(), absent.getId(), cancelled.getId());
        var candidateBefore = jdbc.queryForList("select * from candidates where id = ?", participant.getCandidate().getId());
        JsonNode expectedHistory = history(study.getId(), participant.getId(), researcher).deepCopy();
        Instant start = Instant.now().minusSeconds(1);

        JsonNode created = withdraw(study.getId(), participant.getId(), coordinator, "  Pedido fictício QA 3855  ");

        assertThat(created.get("cancelledVisits").asInt()).isEqualTo(2);
        assertThat(created.get("reason").asText()).isEqualTo("Pedido fictício QA 3855");
        assertThat(created.get("registeredById").asText()).isEqualTo(coordinator.getId().toString());
        assertThat(Instant.parse(created.get("withdrawnAt").asText())).isBetween(start, Instant.now().plusSeconds(1));
        var saved = withdrawalRow(participant.getId()).getFirst();
        assertThat(saved.get("withdrawn_at")).isNotNull();
        assertThat(saved.get("withdrawal_reason")).isEqualTo("Pedido fictício QA 3855");
        assertThat(saved.get("withdrawn_by_id")).isEqualTo(coordinator.getId());
        JsonNode reloaded = json.readTree(mvc.perform(get(URL, study.getId(), participant.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.reason").value("Pedido fictício QA 3855"))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8));
        // PostgreSQL armazena microssegundos; Instant do servidor pode conter nanossegundos.
        assertThat(Instant.parse(reloaded.get("withdrawnAt").asText()))
                .isCloseTo(Instant.parse(created.get("withdrawnAt").asText()), within(1, ChronoUnit.MICROS));
        for (JsonNode entry : expectedHistory.get("visits")) {
            if (entry.get("status").asText().equals("AGENDADA")) ((ObjectNode) entry).put("status", "CANCELADA");
        }
        assertThat(history(study.getId(), participant.getId(), researcher)).isEqualTo(expectedHistory);
        assertThat(jdbc.queryForList("select * from visit_evaluation_results where scheduled_visit_id = ?", performed.getId()))
                .isEqualTo(resultsBefore);
        assertThat(jdbc.queryForList("select * from visit_status_history where scheduled_visit_id in (?, ?, ?)",
                performed.getId(), absent.getId(), cancelled.getId())).containsExactlyInAnyOrderElementsOf(auditsBefore);
        assertThat(jdbc.queryForList("select * from candidates where id = ?", participant.getCandidate().getId())).isEqualTo(candidateBefore);
        var cancellations = jdbc.queryForList("select previous_status, new_status, changed_by_id from visit_status_history where scheduled_visit_id in (?, ?)",
                pendingA.getId(), pendingB.getId());
        assertThat(cancellations).hasSize(2).allSatisfy(row -> {
            assertThat(row.get("previous_status")).isEqualTo("AGENDADA");
            assertThat(row.get("new_status")).isEqualTo("CANCELADA");
            assertThat(row.get("changed_by_id")).isEqualTo(coordinator.getId());
        });
        assertThat(jdbc.queryForObject("select status from scheduled_visits where id = ?", String.class, other.getId())).isEqualTo("AGENDADA");
        assertThat(withdrawalRow(otherParticipant.getId()).getFirst().get("withdrawn_at")).isNull();
        mvc.perform(get(VISITS + "/{visit}/results", study.getId(), performed.getId()).header("Authorization", bearer(coordinator)))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].resultValue").value("120/80 fictício QA 3855"));
    }

    @Test
    void duplicateReturns409WithoutOverwritingWithdrawalOrCreatingAnotherCancellation() throws Exception {
        var coordinator = user(Role.COORDENADOR);
        var study = study(user(Role.PESQUISADOR));
        grant(study, coordinator);
        var participant = participant(study);
        var pending = visit(study, participant, 1, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");
        withdraw(study.getId(), participant.getId(), coordinator, "Primeiro motivo fictício");
        var before = withdrawalRow(participant.getId());
        var audits = jdbc.queryForList("select * from visit_status_history where scheduled_visit_id = ?", pending.getId());

        mvc.perform(post(URL, study.getId(), participant.getId()).header("Authorization", bearer(coordinator))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"reason\":\"Não deve substituir\"}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.message").value("O participante já foi retirado do estudo"));
        assertThat(withdrawalRow(participant.getId())).isEqualTo(before);
        assertThat(jdbc.queryForList("select * from visit_status_history where scheduled_visit_id = ?", pending.getId())).isEqualTo(audits);
    }

    @Test
    void createsNewRequestAfterRejectionAndFulfillsItOnDirectWithdrawal() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var study = study(researcher);
        var studyId = study.getId();
        var coordinator = member(study, Role.COORDENADOR);
        var participant = participant(study);
        var participantUser = linkParticipantAccount(participant);
        var pendingVisit = visit(study, participant, 1, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");
        var first = createRequest(studyId, participantUser, "Primeiro pedido fictício", 201);
        var firstId = first.get("id").asText();
        createRequest(studyId, participantUser, "Pedido duplicado", 409);

        mvc.perform(get(OWN_REQUESTS + "/me", studyId).header("Authorization", bearer(user(Role.PARTICIPANTE))))
                .andExpect(status().isNotFound());
        mvc.perform(decision(studyId, firstId, researcher, "REJEITAR")).andExpect(status().isForbidden());
        mvc.perform(decision(studyId, firstId, user(Role.COORDENADOR), "REJEITAR")).andExpect(status().isForbidden());
        mvc.perform(decision(studyId, firstId, coordinator, "REJEITAR")).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("REJEITADA"));
        mvc.perform(get(OWN_REQUESTS + "/me", studyId).header("Authorization", bearer(participantUser)))
                .andExpect(jsonPath("$.status").value("REJEITADA"));
        assertThat(withdrawalRow(participant.getId()).getFirst().get("withdrawn_at")).isNull();

        var second = createRequest(studyId, participantUser, "Segundo pedido fictício", 201);
        var secondId = second.get("id").asText();
        assertThat(secondId).isNotEqualTo(firstId);
        mvc.perform(get(OWN_REQUESTS + "/me", studyId).header("Authorization", bearer(participantUser)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(secondId))
                .andExpect(jsonPath("$.status").value("PENDENTE"));

        var withdrawal = withdraw(studyId, participant.getId(), coordinator, "Registro direto");
        assertThat(withdrawal.get("cancelledVisits").asInt()).isEqualTo(1);
        var storedWithdrawal = mvc.perform(get(URL, studyId, participant.getId()).header("Authorization", bearer(coordinator)))
                .andExpect(status().isOk()).andReturn();
        var withdrawnAt = json.readTree(storedWithdrawal.getResponse().getContentAsByteArray()).get("withdrawnAt").asText();
        mvc.perform(get(OWN_REQUESTS + "/me", studyId).header("Authorization", bearer(participantUser)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(secondId))
                .andExpect(jsonPath("$.status").value("EFETIVADA"))
                .andExpect(jsonPath("$.processedAt").value(withdrawnAt))
                .andExpect(jsonPath("$.processedById").value(coordinator.getId().toString()))
                .andExpect(jsonPath("$.reason").value("Segundo pedido fictício"));
        mvc.perform(get(STAFF_REQUESTS, studyId).header("Authorization", bearer(coordinator)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(secondId)).andExpect(jsonPath("$[0].status").value("EFETIVADA"))
                .andExpect(jsonPath("$[1].id").value(firstId)).andExpect(jsonPath("$[1].status").value("REJEITADA"))
                .andExpect(jsonPath("$[1].reason").value("Primeiro pedido fictício"));
        assertThat(jdbc.queryForObject("select status from scheduled_visits where id = ?", String.class, pendingVisit.getId()))
                .isEqualTo("CANCELADA");
        mvc.perform(decision(studyId, secondId, coordinator, "APROVAR")).andExpect(status().isConflict());
        createRequest(studyId, participantUser, "Depois da retirada", 409);
    }

    @Test
    void simultaneousRequestsAndConcurrentWithdrawalAndApprovalEachApplyOnlyOnce() throws Exception {
        var study = study(user(Role.PESQUISADOR));
        var studyId = study.getId();
        var coordinator = member(study, Role.COORDENADOR);
        var participant = participant(study);
        var participantUser = linkParticipantAccount(participant);
        var pendingVisit = visit(study, participant, 1, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");

        var requests = race(post(OWN_REQUESTS, studyId).header("Authorization", bearer(participantUser)),
                post(OWN_REQUESTS, studyId).header("Authorization", bearer(participantUser)));
        assertThat(requests).extracting(result -> result.getResponse().getStatus()).containsExactlyInAnyOrder(201, 409);
        var id = requests.stream().filter(result -> result.getResponse().getStatus() == 201).findFirst().orElseThrow();
        String requestId = json.readTree(id.getResponse().getContentAsByteArray()).get("id").asText();

        var withdrawals = race(post(URL, studyId, participant.getId()).header("Authorization", bearer(coordinator)),
                decision(studyId, requestId, coordinator, "APROVAR"));
        var codes = withdrawals.stream().map(result -> result.getResponse().getStatus()).toList();
        assertThat(List.of(List.of(201, 409), List.of(409, 200))).contains(codes);
        assertThat(withdrawalRow(participant.getId()).getFirst().get("withdrawn_at")).isNotNull();
        mvc.perform(get(STAFF_REQUESTS, studyId).header("Authorization", bearer(coordinator)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].status").value("EFETIVADA"));
        assertThat(jdbc.queryForObject("select count(*) from visit_status_history where scheduled_visit_id = ? and new_status = 'CANCELADA'",
                Integer.class, pendingVisit.getId())).isEqualTo(1);
    }

    private User linkParticipantAccount(IncludedParticipant participant) {
        User account = user(Role.PARTICIPANTE);
        jdbc.update("update included_participants set user_id = ? where id = ?", account.getId(), participant.getId());
        return account;
    }

    private JsonNode createRequest(UUID studyId, User user, String reason, int expectedStatus) throws Exception {
        var result = mvc.perform(post(OWN_REQUESTS, studyId).header("Authorization", bearer(user))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("reason", reason))))
                .andExpect(status().is(expectedStatus)).andReturn();
        return json.readTree(result.getResponse().getContentAsByteArray());
    }

    private MockHttpServletRequestBuilder decision(UUID studyId, String requestId, User actor, String decision)
            throws Exception {
        return patch(STAFF_REQUESTS + "/{id}/process", studyId, requestId).header("Authorization", bearer(actor))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("decision", decision)));
    }

    private List<MvcResult> race(MockHttpServletRequestBuilder first, MockHttpServletRequestBuilder second) throws Exception {
        var start = new CountDownLatch(2);
        try (var executor = Executors.newFixedThreadPool(2)) {
            var outcomes = List.of(first, second).stream().map(request -> executor.submit(() -> {
                start.countDown();
                if (!start.await(10, TimeUnit.SECONDS)) throw new IllegalStateException("Requisições não iniciadas");
                return mvc.perform(request).andReturn();
            })).toList();
            return List.of(outcomes.getFirst().get(20, TimeUnit.SECONDS), outcomes.getLast().get(20, TimeUnit.SECONDS));
        }
    }

    @Test
    void refusesNewSchedulesAndReassignmentToWithdrawnParticipantWithoutChangingStoredVisits() throws Exception {
        var coordinator = user(Role.COORDENADOR);
        var study = study(user(Role.PESQUISADOR));
        grant(study, coordinator);
        var withdrawn = participant(study);
        var active = participant(study);
        var pending = visit(study, active, 1, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");
        withdraw(study.getId(), withdrawn.getId(), coordinator, "Retirada fictícia");
        var before = jdbc.queryForList("select * from scheduled_visits where study_id = ?", study.getId());
        String body = json.writeValueAsString(Map.of("includedParticipantId", withdrawn.getId(),
                "plannedVisitId", pending.getPlannedVisit().getId(), "scheduledAt", Instant.now().plus(7, ChronoUnit.DAYS).toString()));

        mvc.perform(post(VISITS, study.getId()).header("Authorization", bearer(coordinator))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnprocessableEntity()).andExpect(jsonPath("$.message").value("O participante foi retirado do estudo e não pode ter visitas agendadas"));
        mvc.perform(put(VISITS + "/{visit}", study.getId(), pending.getId()).header("Authorization", bearer(coordinator))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnprocessableEntity());
        assertThat(jdbc.queryForList("select * from scheduled_visits where study_id = ?", study.getId())).isEqualTo(before);
    }

    @ParameterizedTest
    @ValueSource(booleans = {true, false})
    void withdrawalWithoutVisitsAcceptsMissingBodyOrBlankReason(boolean missingBody) throws Exception {
        var coordinator = user(Role.COORDENADOR);
        var study = study(user(Role.PESQUISADOR));
        grant(study, coordinator);
        var participant = participant(study);
        var request = post(URL, study.getId(), participant.getId()).header("Authorization", bearer(coordinator));
        if (!missingBody) request.contentType(MediaType.APPLICATION_JSON).content("{\"reason\":\"   \"}");
        mvc.perform(request).andExpect(status().isCreated()).andExpect(jsonPath("$.reason").isEmpty())
                .andExpect(jsonPath("$.cancelledVisits").value(0));
        assertThat(withdrawalRow(participant.getId()).getFirst().get("withdrawn_at")).isNotNull();
        assertThat(withdrawalRow(participant.getId()).getFirst().get("withdrawal_reason")).isNull();
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PESQUISADOR", "PARTICIPANTE"})
    void forbiddenRolesCannotWithdrawOrCancelVisits(Role role) throws Exception {
        var study = study(user(Role.PESQUISADOR));
        var participant = participant(study);
        var pending = visit(study, participant, 1, ScheduledVisitStatus.AGENDADA, "2030-01-01T10:00:00Z");
        mvc.perform(post(URL, study.getId(), participant.getId()).header("Authorization", bearer(user(role))))
                .andExpect(status().isForbidden());
        assertThat(withdrawalRow(participant.getId()).getFirst().get("withdrawn_at")).isNull();
        assertThat(jdbc.queryForObject("select status from scheduled_visits where id = ?", String.class, pending.getId())).isEqualTo("AGENDADA");
        assertThat(jdbc.queryForObject("select count(*) from visit_status_history where scheduled_visit_id = ?", Integer.class, pending.getId())).isZero();
    }

    @Test
    void invalidRequestsDoNotWithdrawParticipant() throws Exception {
        var coordinator = user(Role.COORDENADOR);
        var study = study(user(Role.PESQUISADOR));
        var otherStudy = study(user(Role.PESQUISADOR));
        grant(study, coordinator);
        grant(otherStudy, coordinator);
        var participant = participant(study);
        mvc.perform(get(URL, study.getId(), participant.getId()).header("Authorization", bearer(coordinator))).andExpect(status().isNotFound());
        mvc.perform(post(URL, otherStudy.getId(), participant.getId()).header("Authorization", bearer(coordinator))).andExpect(status().isNotFound());
        mvc.perform(post(URL, study.getId(), participant.getId())).andExpect(status().isUnauthorized());
        mvc.perform(post(URL, study.getId(), participant.getId()).header("Authorization", bearer(coordinator))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("reason", "x".repeat(501)))))
                .andExpect(status().isBadRequest());
        assertThat(withdrawalRow(participant.getId()).getFirst().get("withdrawn_at")).isNull();
    }
}
