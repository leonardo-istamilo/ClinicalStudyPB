package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.Candidate;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import jakarta.persistence.PersistenceException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.dao.DataIntegrityViolationException;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Integra o modelo RF14 com PostgreSQL e Flyway reais. Use EXCLUSIVAMENTE
 * banco de testes e RUN_RF14_DB_TESTS=true; nao roda no CI convencional.
 * Cada teste desfaz os dados transacionais inseridos.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@EnabledIfEnvironmentVariable(named = "RUN_RF14_DB_TESTS", matches = "true")
class VisitEvaluationResultRepositoryIntegrationTest {

    @Autowired private TestEntityManager entityManager;
    @Autowired private VisitEvaluationResultRepository results;

    @Test
    void savesAndFindsResultByScheduleAndActivity() {
        Study study = study();
        PlannedVisit planned = plannedVisit(study, 1);
        VisitActivity activity = activity(study, planned);
        ScheduledVisit schedule = schedule(study, planned);
        entityManager.flush();

        VisitEvaluationResult result = result(schedule, activity, planned, "Resultado ficticio A");
        VisitEvaluationResult saved = results.saveAndFlush(result);
        UUID id = saved.getId();
        entityManager.clear();

        VisitEvaluationResult loaded = results.findByScheduledVisitIdAndVisitActivityId(
                schedule.getId(), activity.getId()).orElseThrow();
        assertThat(loaded.getId()).isEqualTo(id);
        assertThat(loaded.getResultValue()).isEqualTo("Resultado ficticio A");
        assertThat(loaded.getRecordedAt()).isNotNull();
        assertThat(loaded.getScheduledVisit().getId()).isEqualTo(schedule.getId());
        assertThat(loaded.getVisitActivity().getId()).isEqualTo(activity.getId());
        assertThat(loaded.getPlannedVisit().getId()).isEqualTo(planned.getId());
        assertThat(results.existsByScheduledVisitIdAndVisitActivityId(
                schedule.getId(), activity.getId())).isTrue();
        assertThat(results.findByScheduledVisitIdOrderByRecordedAtDescIdDesc(schedule.getId()))
                .extracting(VisitEvaluationResult::getId).contains(id);
    }

    @Test
    void databaseRejectsActivityBelongingToAnotherPlannedVisit() {
        Study study = study();
        PlannedVisit plannedA = plannedVisit(study, 1);
        PlannedVisit plannedB = plannedVisit(study, 2);
        VisitActivity activityB = activity(study, plannedB);
        ScheduledVisit scheduleA = schedule(study, plannedA);
        entityManager.flush();

        assertThatThrownBy(() -> results.saveAndFlush(
                result(scheduleA, activityB, plannedA, "Nao pode ser salvo")))
                .isInstanceOfAny(PersistenceException.class, DataIntegrityViolationException.class);
    }

    @Test
    void databaseRejectsDuplicateResultForSameScheduleAndActivity() {
        Study study = study();
        PlannedVisit planned = plannedVisit(study, 1);
        VisitActivity activity = activity(study, planned);
        ScheduledVisit schedule = schedule(study, planned);
        entityManager.flush();
        results.saveAndFlush(result(schedule, activity, planned, "Primeiro"));

        assertThatThrownBy(() -> results.saveAndFlush(
                result(schedule, activity, planned, "Segundo")))
                .isInstanceOfAny(PersistenceException.class, DataIntegrityViolationException.class);
    }

    @Test
    void databaseRejectsBlankResultValue() {
        Study study = study();
        PlannedVisit planned = plannedVisit(study, 1);
        VisitActivity activity = activity(study, planned);
        ScheduledVisit schedule = schedule(study, planned);
        entityManager.flush();

        assertThatThrownBy(() -> results.saveAndFlush(
                result(schedule, activity, planned, "   ")))
                .isInstanceOfAny(PersistenceException.class, DataIntegrityViolationException.class);
    }

    private Study study() {
        User responsible = new User();
        responsible.setName("Pesquisador RF14");
        responsible.setEmail("pesq-rf14-" + UUID.randomUUID() + "@example.test");
        responsible.setPasswordHash("hash-ficticio");
        responsible.setRole(Role.PESQUISADOR);
        entityManager.persist(responsible);

        Study study = new Study();
        study.setTitle("Estudo ficticio RF14");
        study.setObjective("Validar resultados de avaliacoes ficticias");
        study.setResponsible(responsible);
        study.setStartDate(LocalDate.of(2026, 11, 1));
        study.setEndDate(LocalDate.of(2027, 1, 31));
        study.setParticipantLimit(5);
        entityManager.persist(study);
        return study;
    }

    private PlannedVisit plannedVisit(Study study, int order) {
        PlannedVisit planned = new PlannedVisit();
        planned.setStudy(study);
        planned.setName("Visita ficticia RF14 " + order);
        planned.setVisitOrder(order);
        planned.setRelativeDay(order - 1);
        entityManager.persist(planned);
        return planned;
    }

    private VisitActivity activity(Study study, PlannedVisit planned) {
        VisitActivity activity = new VisitActivity();
        activity.setStudy(study);
        activity.setPlannedVisit(planned);
        activity.setName("Atividade ficticia RF14");
        activity.setActivityOrder(1);
        entityManager.persist(activity);
        return activity;
    }

    private ScheduledVisit schedule(Study study, PlannedVisit planned) {
        Candidate candidate = new Candidate();
        candidate.setStudy(study);
        candidate.setCode("RF14-" + UUID.randomUUID().toString().substring(0, 8));
        candidate.setName("Candidato ficticio RF14");
        entityManager.persist(candidate);

        IncludedParticipant included = new IncludedParticipant();
        included.setStudy(study);
        included.setCandidate(candidate);
        entityManager.persist(included);

        ScheduledVisit scheduled = new ScheduledVisit();
        scheduled.setStudy(study);
        scheduled.setIncludedParticipant(included);
        scheduled.setPlannedVisit(planned);
        scheduled.setScheduledAt(Instant.parse("2026-11-13T14:00:00Z"));
        entityManager.persist(scheduled);
        return scheduled;
    }

    private VisitEvaluationResult result(ScheduledVisit scheduled, VisitActivity activity,
                                         PlannedVisit planned, String value) {
        VisitEvaluationResult result = new VisitEvaluationResult();
        result.setScheduledVisit(scheduled);
        result.setVisitActivity(activity);
        result.setPlannedVisit(planned);
        result.setResultValue(value);
        result.setNotes("Registro inteiramente ficticio");
        return result;
    }
}
