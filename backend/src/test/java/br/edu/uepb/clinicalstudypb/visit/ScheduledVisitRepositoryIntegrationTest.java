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
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.dao.DataIntegrityViolationException;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Teste de integracao real: habilite RUN_RF12_DB_TESTS=true contra PostgreSQL
 * de TESTE com Flyway ativo. Nao roda no CI comum, que nao sobe PostgreSQL.
 * @DataJpaTest reverte os registros inseridos em cada teste.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@EnabledIfEnvironmentVariable(named = "RUN_RF12_DB_TESTS", matches = "true")
class ScheduledVisitRepositoryIntegrationTest {

    @Autowired private TestEntityManager entityManager;
    @Autowired private ScheduledVisitRepository scheduledVisitRepository;
    @Autowired private VisitConfirmationRepository confirmationRepository;

    @Test
    void listsConfirmationsOnlyForRequestedStudy() {
        Study studyA = study();
        Study studyB = study();
        ScheduledVisit visitA = scheduledVisitRepository.saveAndFlush(schedule(studyA, includedParticipant(studyA), plannedVisit(studyA)));
        ScheduledVisit visitB = scheduledVisitRepository.saveAndFlush(schedule(studyB, includedParticipant(studyB), plannedVisit(studyB)));
        for (ScheduledVisit visit : java.util.List.of(visitA, visitB)) {
            VisitConfirmation confirmation = new VisitConfirmation();
            confirmation.setScheduledVisit(visit);
            User user = new User();
            user.setName("Participante RF19");
            user.setEmail("part-rf19-" + UUID.randomUUID() + "@example.test");
            user.setPasswordHash("hash-ficticio");
            user.setRole(Role.PARTICIPANTE);
            entityManager.persist(user);
            visit.getIncludedParticipant().setUser(user);
            confirmation.setConfirmedBy(user);
            confirmationRepository.saveAndFlush(confirmation);
        }
        UUID idA = visitA.getId();
        UUID idB = visitB.getId();
        entityManager.clear();
        assertThat(confirmationRepository.findAllByStudyId(studyA.getId()))
                .extracting(c -> c.getScheduledVisit().getId()).containsExactly(idA);
        assertThat(confirmationRepository.findAllByStudyId(studyB.getId()))
                .extracting(c -> c.getScheduledVisit().getId()).containsExactly(idB);
    }

    @Test
    void savesScheduleAndQueriesItByStudyAndParticipant() {
        Study study = study();
        IncludedParticipant included = includedParticipant(study);
        PlannedVisit planned = plannedVisit(study);
        entityManager.flush();

        ScheduledVisit schedule = schedule(study, included, planned);
        ScheduledVisit saved = scheduledVisitRepository.saveAndFlush(schedule);
        UUID id = saved.getId();
        entityManager.clear();

        ScheduledVisit stored = scheduledVisitRepository.findByIdAndStudyId(id, study.getId()).orElseThrow();
        assertThat(stored.getStatus()).isEqualTo(ScheduledVisitStatus.AGENDADA);
        assertThat(stored.getScheduledAt()).isEqualTo(Instant.parse("2026-11-13T14:00:00Z"));
        assertThat(stored.getCreatedAt()).isNotNull();
        assertThat(stored.getIncludedParticipant().getId()).isEqualTo(included.getId());
        assertThat(stored.getPlannedVisit().getId()).isEqualTo(planned.getId());
        assertThat(scheduledVisitRepository.findByStudyIdOrderByScheduledAtAscIdAsc(study.getId()))
                .extracting(ScheduledVisit::getId).contains(id);
        assertThat(scheduledVisitRepository.findByIncludedParticipantIdOrderByScheduledAtAscIdAsc(included.getId()))
                .extracting(ScheduledVisit::getId).contains(id);
        assertThat(scheduledVisitRepository.existsByIncludedParticipantIdAndPlannedVisitId(
                included.getId(), planned.getId())).isTrue();
    }

    @Test
    void databaseRejectsVisitFromDifferentStudy() {
        Study studyA = study();
        Study studyB = study();
        IncludedParticipant includedA = includedParticipant(studyA);
        PlannedVisit plannedB = plannedVisit(studyB);
        entityManager.flush();

        assertThatThrownBy(() -> scheduledVisitRepository.saveAndFlush(
                schedule(studyA, includedA, plannedB)))
                .isInstanceOfAny(PersistenceException.class, DataIntegrityViolationException.class);
    }

    @Test
    void databaseRejectsDuplicateScheduleForSameParticipantAndPlannedVisit() {
        Study study = study();
        IncludedParticipant included = includedParticipant(study);
        PlannedVisit planned = plannedVisit(study);
        entityManager.flush();
        scheduledVisitRepository.saveAndFlush(schedule(study, included, planned));

        assertThatThrownBy(() -> scheduledVisitRepository.saveAndFlush(
                schedule(study, included, planned)))
                .isInstanceOfAny(PersistenceException.class, DataIntegrityViolationException.class);
    }

    private Study study() {
        User responsible = new User();
        responsible.setName("Pesquisador RF12");
        responsible.setEmail("pesq-rf12-" + UUID.randomUUID() + "@example.test");
        responsible.setPasswordHash("hash-ficticio");
        responsible.setRole(Role.PESQUISADOR);
        entityManager.persist(responsible);

        Study study = new Study();
        study.setTitle("Estudo ficticio RF12");
        study.setObjective("Validar agendamentos ficticios");
        study.setResponsible(responsible);
        study.setStartDate(LocalDate.of(2026, 11, 1));
        study.setEndDate(LocalDate.of(2027, 1, 31));
        study.setParticipantLimit(5);
        entityManager.persist(study);
        return study;
    }

    private IncludedParticipant includedParticipant(Study study) {
        Candidate candidate = new Candidate();
        candidate.setStudy(study);
        candidate.setCode("RF12-" + UUID.randomUUID().toString().substring(0, 8));
        candidate.setName("Candidato ficticio RF12");
        entityManager.persist(candidate);

        IncludedParticipant included = new IncludedParticipant();
        included.setStudy(study);
        included.setCandidate(candidate);
        entityManager.persist(included);
        return included;
    }

    private PlannedVisit plannedVisit(Study study) {
        PlannedVisit visit = new PlannedVisit();
        visit.setStudy(study);
        visit.setName("Visita ficticia RF12");
        visit.setVisitOrder(1);
        visit.setRelativeDay(0);
        entityManager.persist(visit);
        return visit;
    }

    private ScheduledVisit schedule(Study study, IncludedParticipant included, PlannedVisit planned) {
        ScheduledVisit schedule = new ScheduledVisit();
        schedule.setStudy(study);
        schedule.setIncludedParticipant(included);
        schedule.setPlannedVisit(planned);
        schedule.setScheduledAt(Instant.parse("2026-11-13T14:00:00Z"));
        return schedule;
    }
}
