package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.http.MediaType;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** RF14: opt-in exclusivo ao PostgreSQL descartável de QA. */
@EnabledIfEnvironmentVariable(named = "RUN_RF14_DB_TESTS", matches = "true")
class VisitEvaluationResultHttpPersistenceTest extends VisitQaDatabaseSupport {
    private static final String URL = "/api/studies/{study}/scheduled-visits/{visit}/results";

    @Test
    void commitsResultAndReadsItInAnotherRequestWithoutDuplicating() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var study = study(researcher);
        var visit = visit(study, participant(study), 1, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        var activity = activity(visit, 1);
        var input = new VisitEvaluationResultRequest(activity.getId(), "  120/80 fictício  ", "  Sem intercorrências  ");

        String body = mvc.perform(post(URL, study.getId(), visit.getId()).header("Authorization", bearer(researcher))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.resultValue").value("120/80 fictício"))
                .andExpect(jsonPath("$.notes").value("Sem intercorrências"))
                .andExpect(jsonPath("$.recordedAt").isNotEmpty())
                .andReturn().getResponse().getContentAsString();
        UUID resultId = UUID.fromString(json.readTree(body).get("id").asText());
        assertThat(jdbc.queryForObject("select result_value from visit_evaluation_results where id = ?",
                String.class, resultId)).isEqualTo("120/80 fictício");

        mvc.perform(get(URL, study.getId(), visit.getId()).header("Authorization", bearer(member(study, Role.COORDENADOR))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(resultId.toString()))
                .andExpect(jsonPath("$[0].activityName").value(activity.getName()));
        mvc.perform(post(URL, study.getId(), visit.getId()).header("Authorization", bearer(researcher))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(input)))
                .andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select count(*) from visit_evaluation_results where scheduled_visit_id = ?",
                Integer.class, visit.getId())).isEqualTo(1);
    }

    @ParameterizedTest
    @EnumSource(value = ScheduledVisitStatus.class, names = {"AGENDADA", "AUSENTE", "CANCELADA"})
    void refusesUnperformedVisitsWithoutWriting(ScheduledVisitStatus situation) throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var study = study(researcher);
        var visit = visit(study, participant(study), 1, situation, "2030-01-10T10:00:00Z");
        var activity = activity(visit, 1);
        mvc.perform(post(URL, study.getId(), visit.getId()).header("Authorization", bearer(researcher))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(
                                new VisitEvaluationResultRequest(activity.getId(), "Fictício", null))))
                .andExpect(status().isUnprocessableEntity());
        assertThat(jdbc.queryForObject("select count(*) from visit_evaluation_results where scheduled_visit_id = ?",
                Integer.class, visit.getId())).isZero();
    }

    @Test
    void refusesScheduleAndActivityFromDifferentStudiesWithoutWriting() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var studyA = study(researcher);
        var studyB = study(researcher);
        var visitA = visit(studyA, participant(studyA), 1, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        var visitB = visit(studyB, participant(studyB), 1, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        var activityB = activity(visitB, 1);
        mvc.perform(post(URL, studyA.getId(), visitA.getId()).header("Authorization", bearer(researcher))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(
                                new VisitEvaluationResultRequest(activityB.getId(), "Fictício", null))))
                .andExpect(status().isNotFound());
        mvc.perform(get(URL, studyA.getId(), visitB.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isNotFound());
        assertThat(jdbc.queryForObject("select count(*) from visit_evaluation_results where scheduled_visit_id in (?, ?)",
                Integer.class, visitA.getId(), visitB.getId())).isZero();
    }
}
