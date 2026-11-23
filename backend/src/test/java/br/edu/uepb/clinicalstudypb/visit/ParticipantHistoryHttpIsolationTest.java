package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.user.Role;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.SoftAssertions.assertSoftly;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** RF15: opt-in ao banco QA; inclui regressões que falham enquanto existir exposição entre estudos. */
@EnabledIfEnvironmentVariable(named = "RUN_RF15_DB_TESTS", matches = "true")
class ParticipantHistoryHttpIsolationTest extends VisitQaDatabaseSupport {
    private static final String URL = "/api/studies/{study}/included-participants/{participant}/history";

    private UUID result(ScheduledVisit visit, int order, String value, String at) {
        var activity = activity(visit, order);
        return tx.execute(status -> {
            VisitEvaluationResult result = new VisitEvaluationResult();
            result.setScheduledVisit(em.getReference(ScheduledVisit.class, visit.getId()));
            result.setPlannedVisit(em.getReference(PlannedVisit.class, visit.getPlannedVisit().getId()));
            result.setVisitActivity(em.getReference(VisitActivity.class, activity.getId()));
            result.setResultValue(value);
            result.setRecordedAt(Instant.parse(at));
            em.persist(result);
            return result.getId();
        });
    }

    @Test
    void ordersPersistedVisitsAndResultsAndIsolatesTwoParticipants() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var study = study(researcher);
        var ana = participant(study);
        var bia = participant(study);
        // Insere fora de ordem para verificar a consulta SQL, sem mock do repositório.
        var later = visit(study, ana, 1, ScheduledVisitStatus.AGENDADA, "2030-02-10T10:00:00Z");
        var earlier = visit(study, ana, 2, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        var other = visit(study, bia, 3, ScheduledVisitStatus.REALIZADA, "2030-01-05T10:00:00Z");
        UUID old = result(earlier, 1, "ANA antigo fictício", "2030-01-10T11:00:00Z");
        UUID recent = result(earlier, 2, "ANA recente fictício", "2030-01-10T12:00:00Z");
        UUID foreign = result(other, 1, "BIA exclusivo fictício", "2030-01-05T11:00:00Z");

        String anaBody = mvc.perform(get(URL, study.getId(), ana.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.participantId").value(ana.getId().toString()))
                .andExpect(jsonPath("$.studyId").value(study.getId().toString()))
                .andExpect(jsonPath("$.visits.length()").value(2))
                .andExpect(jsonPath("$.visits[0].scheduledVisitId").value(earlier.getId().toString()))
                .andExpect(jsonPath("$.visits[0].status").value("REALIZADA"))
                .andExpect(jsonPath("$.visits[0].results[0].id").value(recent.toString()))
                .andExpect(jsonPath("$.visits[0].results[1].id").value(old.toString()))
                .andExpect(jsonPath("$.visits[1].scheduledVisitId").value(later.getId().toString()))
                .andExpect(jsonPath("$.visits[1].results").isEmpty())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(anaBody).doesNotContain(foreign.toString(), "BIA exclusivo");
        String biaBody = mvc.perform(get(URL, study.getId(), bia.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.visits.length()").value(1))
                .andExpect(jsonPath("$.visits[0].results[0].id").value(foreign.toString()))
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(biaBody).doesNotContain(old.toString(), recent.toString(), "ANA antigo", "ANA recente");
    }

    @Test
    void usesIdsToBreakTiesWhenVisitsAndResultsHaveSameTimestamp() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var study = study(researcher);
        var participant = participant(study);
        var a = visit(study, participant, 1, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        var b = visit(study, participant, 2, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        var orderedVisits = List.of(a, b).stream().sorted(Comparator.comparing(v -> v.getId().toString())).toList();
        UUID r1 = result(orderedVisits.getFirst(), 1, "Resultado fictício A", "2030-01-10T12:00:00Z");
        UUID r2 = result(orderedVisits.getFirst(), 2, "Resultado fictício B", "2030-01-10T12:00:00Z");
        var orderedResults = List.of(r1.toString(), r2.toString()).stream().sorted(Comparator.reverseOrder()).toList();
        mvc.perform(get(URL, study.getId(), participant.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visits[0].scheduledVisitId").value(orderedVisits.get(0).getId().toString()))
                .andExpect(jsonPath("$.visits[1].scheduledVisitId").value(orderedVisits.get(1).getId().toString()))
                .andExpect(jsonPath("$.visits[0].results[0].id").value(orderedResults.get(0)))
                .andExpect(jsonPath("$.visits[0].results[1].id").value(orderedResults.get(1)));
    }

    @Test
    void rejectsParticipantIdUnderAnotherStudyAndReturnsEmptyHistoryForNewParticipant() throws Exception {
        var researcher = user(Role.PESQUISADOR);
        var studyA = study(researcher);
        var studyB = study(researcher);
        var participantA = participant(studyA);
        mvc.perform(get(URL, studyB.getId(), participantA.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.visits").doesNotExist());
        mvc.perform(get(URL, studyA.getId(), participantA.getId()).header("Authorization", bearer(researcher)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.visits").isEmpty());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"ADMIN", "PARTICIPANTE"})
    void refusesForbiddenRolesEvenWhenIdsExist(Role role) throws Exception {
        var study = study(user(Role.PESQUISADOR));
        var participant = participant(study);
        mvc.perform(get(URL, study.getId(), participant.getId()).header("Authorization", bearer(user(role))))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.visits").doesNotExist());
        mvc.perform(get(URL, study.getId(), participant.getId()))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.visits").doesNotExist());
    }

    @ParameterizedTest
    @EnumSource(value = Role.class, names = {"PESQUISADOR", "COORDENADOR"})
    void refusesHistoryFromStudyWithoutUserAssociation(Role role) throws Exception {
        var owner = user(Role.PESQUISADOR);
        var outsider = user(role);
        var privateStudy = study(owner);
        // O profissional não é responsável nem possui vínculo com o estudo alvo.
        if (role == Role.PESQUISADOR) study(outsider);
        var participant = participant(privateStudy);
        var visit = visit(privateStudy, participant, 1, ScheduledVisitStatus.REALIZADA, "2030-01-10T10:00:00Z");
        UUID secret = result(visit, 1, "RESULTADO RESTRITO FICTÍCIO QA", "2030-01-10T12:00:00Z");

        var response = mvc.perform(get(URL, privateStudy.getId(), participant.getId())
                        .header("Authorization", bearer(outsider)))
                .andReturn().getResponse();
        String body = response.getContentAsString(StandardCharsets.UTF_8);
        // Captura as duas violações (status e corpo), sem aprovar o comportamento inseguro.
        assertSoftly(softly -> {
            softly.assertThat(response.getStatus()).as("%s sem vínculo deve ter acesso negado", role)
                    .isIn(403, 404);
            softly.assertThat(body).as("%s não deve receber avaliações de outro estudo", role)
                    .doesNotContain(secret.toString(), "RESULTADO RESTRITO");
        });
    }
}
