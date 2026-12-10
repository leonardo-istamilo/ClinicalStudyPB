package br.edu.uepb.clinicalstudypb.visit;

import br.edu.uepb.clinicalstudypb.candidate.Candidate;
import br.edu.uepb.clinicalstudypb.candidate.IncludedParticipant;
import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.AfterEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.MockMvcPrint;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** QA com JWT, serviços, migrations e PostgreSQL reais; transações HTTP independentes. */
@SpringBootTest(properties = {
        "spring.datasource.url=${QA_DB_URL:jdbc:postgresql://localhost:55432/clinicalstudypb_qa}",
        "spring.datasource.username=${QA_DB_USER:qa}",
        "spring.datasource.password=${QA_DB_PASSWORD:qa}",
        "app.seed.enabled=false"
})
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
public abstract class VisitQaDatabaseSupport {
    @Autowired protected MockMvc mvc;
    @Autowired protected ObjectMapper json;
    @Autowired protected EntityManager em;
    @Autowired protected TransactionTemplate tx;
    @Autowired protected JdbcTemplate jdbc;
    @Autowired protected JwtService jwt;
    private final List<UUID> studyIds = new ArrayList<>();
    private final List<UUID> userIds = new ArrayList<>();

    protected User user(Role role) {
        return tx.execute(status -> {
            User user = new User();
            user.setName("Usuário fictício QA " + role);
            user.setEmail("qa-visits-" + UUID.randomUUID() + "@example.test");
            user.setPasswordHash("hash-ficticio");
            user.setRole(role);
            em.persist(user);
            userIds.add(user.getId());
            return user;
        });
    }

    protected Study study(User responsible) {
        return tx.execute(status -> {
            Study study = new Study();
            study.setTitle("Estudo fictício QA");
            study.setObjective("Verificar resultados e isolamento do histórico");
            study.setResponsible(em.getReference(User.class, responsible.getId()));
            study.setStartDate(LocalDate.of(2026, 1, 1));
            study.setEndDate(LocalDate.of(2031, 12, 31));
            study.setParticipantLimit(10);
            em.persist(study);
            studyIds.add(study.getId());
            return study;
        });
    }

    protected IncludedParticipant participant(Study study) {
        return tx.execute(status -> {
            Candidate candidate = new Candidate();
            candidate.setStudy(em.getReference(Study.class, study.getId()));
            candidate.setCode("QA-" + UUID.randomUUID().toString().substring(0, 12));
            candidate.setName("Participante fictício QA");
            em.persist(candidate);
            IncludedParticipant included = new IncludedParticipant();
            included.setStudy(candidate.getStudy());
            included.setCandidate(candidate);
            em.persist(included);
            return included;
        });
    }

    protected ScheduledVisit visit(Study study, IncludedParticipant participant, int order,
                                   ScheduledVisitStatus situation, String date) {
        return tx.execute(status -> {
            PlannedVisit planned = new PlannedVisit();
            planned.setStudy(em.getReference(Study.class, study.getId()));
            planned.setName("Visita fictícia " + order);
            planned.setVisitOrder(order);
            planned.setRelativeDay(order);
            em.persist(planned);
            ScheduledVisit visit = new ScheduledVisit();
            visit.setStudy(planned.getStudy());
            visit.setIncludedParticipant(em.getReference(IncludedParticipant.class, participant.getId()));
            visit.setPlannedVisit(planned);
            visit.setStatus(situation);
            visit.setScheduledAt(Instant.parse(date));
            em.persist(visit);
            return visit;
        });
    }

    protected VisitActivity activity(ScheduledVisit visit, int order) {
        return tx.execute(status -> {
            VisitActivity activity = new VisitActivity();
            activity.setStudy(em.getReference(Study.class, visit.getStudy().getId()));
            activity.setPlannedVisit(em.getReference(PlannedVisit.class, visit.getPlannedVisit().getId()));
            activity.setName("Avaliação fictícia " + order);
            activity.setActivityOrder(order);
            em.persist(activity);
            return activity;
        });
    }

    protected String bearer(User user) { return "Bearer " + jwt.generate(user).token(); }

    /** Associação explícita de massa positiva; não altera a identidade usada nos testes negativos. */
    protected void grant(Study study, User professional) {
        jdbc.update("insert into study_team(study_id, user_id, granted_by_id) values (?, ?, ?) on conflict do nothing",
                study.getId(), professional.getId(), study.getResponsible().getId());
    }

    protected User member(Study study, Role role) {
        User professional = user(role);
        grant(study, professional);
        return professional;
    }

    @AfterEach
    void cleanOnlyCreatedFixtures() {
        tx.executeWithoutResult(status -> {
            for (UUID id : studyIds) {
                jdbc.update("delete from participant_withdrawal_requests where included_participant_id in (select id from included_participants where study_id = ?)", id);
                jdbc.update("delete from visit_evaluation_results where scheduled_visit_id in (select id from scheduled_visits where study_id = ?)", id);
                jdbc.update("delete from visit_status_history where scheduled_visit_id in (select id from scheduled_visits where study_id = ?)", id);
                jdbc.update("delete from scheduled_visits where study_id = ?", id);
                jdbc.update("delete from visit_activities where study_id = ?", id);
                jdbc.update("delete from planned_visits where study_id = ?", id);
                jdbc.update("delete from included_participants where study_id = ?", id);
                jdbc.update("delete from candidates where study_id = ?", id);
                jdbc.update("delete from studies where id = ?", id);
            }
            for (UUID id : userIds) jdbc.update("delete from users where id = ?", id);
        });
    }
}
