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

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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
