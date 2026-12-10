package br.edu.uepb.clinicalstudypb.candidate;

import br.edu.uepb.clinicalstudypb.security.JwtService;
import br.edu.uepb.clinicalstudypb.study.Study;
import br.edu.uepb.clinicalstudypb.study.StudyStatus;
import br.edu.uepb.clinicalstudypb.user.Role;
import br.edu.uepb.clinicalstudypb.user.User;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;

import javax.sql.DataSource;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Connection;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;

/** HTTP, JWT, services, Flyway e PostgreSQL reais. Executar com -Ppostgres-it. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=${QA_DB_URL:jdbc:postgresql://localhost:55432/clinicalstudypb_qa}",
        "spring.datasource.username=${QA_DB_USER:qa}",
        "spring.datasource.password=${QA_DB_PASSWORD:qa}",
        "spring.datasource.hikari.maximum-pool-size=24",
        "spring.datasource.hikari.transaction-isolation=TRANSACTION_READ_COMMITTED",
        "app.seed.enabled=false"
})
class ParticipantInclusionConcurrencyIT {

    @LocalServerPort private int port;
    @Autowired private EntityManager entityManager;
    @Autowired private TransactionTemplate transactions;
    @Autowired private DataSource dataSource;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private JwtService jwt;
    @Autowired private ObjectMapper json;

    private UUID studyId;
    private UUID userId;

    @AfterEach
    void removeOnlyThisTestsFixtures() {
        // As transações das requisições já foram commitadas: rollback do teste não as limpa.
        transactions.executeWithoutResult(status -> {
            if (studyId != null) {
                jdbc.update("delete from included_participants where study_id = ?", studyId);
                jdbc.update("delete from candidate_consents where candidate_id in (select id from candidates where study_id = ?)", studyId);
                jdbc.update("delete from candidate_evaluations where candidate_id in (select id from candidates where study_id = ?)", studyId);
                jdbc.update("delete from candidates where study_id = ?", studyId);
                jdbc.update("delete from studies where id = ?", studyId);
            }
            if (userId != null) jdbc.update("delete from users where id = ?", userId);
        });
    }

    @ParameterizedTest(name = "{0} requisições disputam a última vaga")
    @ValueSource(ints = {2, 8, 16})
    void onlyOneCandidateGetsTheLastPlace(int requests) throws Exception {
        Fixture fixture = fixtures(3, 2, requests);
        assertResponses(race(fixture.candidates(), fixture.token()), 1, "limite de participantes");
        assertThat(includedCount()).isEqualTo(3);
    }

    @Test
    void simultaneousRequestsForSameCandidateCreateOnlyOneInclusion() throws Exception {
        Fixture fixture = fixtures(10, 0, 1);
        assertResponses(race(Collections.nCopies(8, fixture.candidates().getFirst()), fixture.token()),
                1, "já está incluído");
        assertThat(includedCount()).isEqualTo(1);
    }

    @Test
    void fullStudyRejectsEveryConcurrentRequest() throws Exception {
        Fixture fixture = fixtures(3, 3, 8);
        assertResponses(race(fixture.candidates(), fixture.token()), 0, "limite de participantes");
        assertThat(includedCount()).isEqualTo(3);
    }

    @Test
    void withdrawalDoesNotReopenCapacityAndBothMonitoringEndpointsAgree() throws Exception {
        Fixture fixture = fixtures(1, 1, 1);
        UUID includedId = jdbc.queryForObject("select id from included_participants where study_id = ?", UUID.class, studyId);
        String studyPath = "/api/studies/" + studyId;

        try (var client = HttpClient.newHttpClient()) {
            var withdrawal = client.send(request(studyPath + "/included-participants/" + includedId + "/withdrawal", fixture)
                    .POST(HttpRequest.BodyPublishers.noBody()).build(), HttpResponse.BodyHandlers.ofString());
            assertThat(withdrawal.statusCode()).isEqualTo(201);
            var indicators = client.send(request(studyPath + "/indicators", fixture).GET().build(), HttpResponse.BodyHandlers.ofString());
            var report = client.send(request(studyPath + "/reports/recruitment-follow-up", fixture).GET().build(),
                    HttpResponse.BodyHandlers.ofString());
            assertThat(indicators.statusCode()).isEqualTo(200);
            assertThat(report.statusCode()).isEqualTo(200);
            var participants = json.readTree(indicators.body()).get("participants");
            var recruitment = json.readTree(report.body()).get("recruitment");
            assertThat(participants.get("remainingSlots").longValue()).isZero();
            assertThat(participants.get("occupancyRate").doubleValue()).isEqualTo(100);
            assertThat(participants.get("totalIncluded").longValue()).isEqualTo(1)
                    .isEqualTo(recruitment.get("included").longValue());
            assertThat(participants.get("withdrawn").longValue()).isEqualTo(1)
                    .isEqualTo(recruitment.get("withdrawn").longValue());
            assertThat(participants.get("active").longValue()).isZero()
                    .isEqualTo(recruitment.get("activeParticipants").longValue());
        }

        assertResponses(race(fixture.candidates(), fixture.token()), 0, "limite de participantes");
        assertThat(includedCount()).isEqualTo(1);
    }

    private HttpRequest.Builder request(String path, Fixture fixture) {
        return HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .timeout(Duration.ofSeconds(20)).header("Authorization", "Bearer " + fixture.token());
    }

    private Fixture fixtures(int limit, int alreadyIncluded, int contenders) {
        return transactions.execute(status -> {
            User coordinator = new User();
            coordinator.setName("Coordenador fictício QA 3640");
            coordinator.setEmail("qa-3640-" + UUID.randomUUID() + "@example.test");
            coordinator.setPasswordHash("hash-ficticio");
            coordinator.setRole(Role.COORDENADOR);
            entityManager.persist(coordinator);
            userId = coordinator.getId();

            Study study = new Study();
            study.setTitle("Estudo fictício QA 3640");
            study.setObjective("Comprovar limite sob concorrência");
            study.setResponsible(coordinator);
            study.setStartDate(LocalDate.of(2026, 11, 1));
            study.setEndDate(LocalDate.of(2027, 1, 31));
            study.setParticipantLimit(limit);
            study.setStatus(StudyStatus.RECRUTAMENTO);
            entityManager.persist(study);
            studyId = study.getId();

            List<UUID> candidates = new ArrayList<>();
            for (int i = 0; i < alreadyIncluded + contenders; i++) {
                Candidate candidate = new Candidate();
                candidate.setStudy(study);
                candidate.setCode("QA-3640-" + i);
                candidate.setName("Candidato fictício " + i);
                entityManager.persist(candidate);
                CandidateEvaluation evaluation = new CandidateEvaluation();
                evaluation.setCandidate(candidate);
                evaluation.setResult(EligibilityResult.ELEGIVEL);
                entityManager.persist(evaluation);
                CandidateConsent consent = new CandidateConsent();
                consent.setCandidate(candidate);
                consent.setDecision(ConsentDecision.ACEITO);
                entityManager.persist(consent);
                if (i < alreadyIncluded) {
                    IncludedParticipant included = new IncludedParticipant();
                    included.setStudy(study);
                    included.setCandidate(candidate);
                    entityManager.persist(included);
                } else {
                    candidates.add(candidate.getId());
                }
            }
            entityManager.flush();
            return new Fixture(candidates, jwt.generate(coordinator).token());
        });
    }

    private List<HttpResponse<String>> race(List<UUID> candidates, String token) throws Exception {
        CountDownLatch ready = new CountDownLatch(candidates.size());
        CountDownLatch start = new CountDownLatch(1);
        List<Future<HttpResponse<String>>> futures = new ArrayList<>();
        try (var workers = Executors.newFixedThreadPool(candidates.size());
             var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
             Connection blocker = dataSource.getConnection()) {
            blocker.setAutoCommit(false);
            try {
                try (var statement = blocker.prepareStatement("select id from studies where id = ? for update")) {
                    statement.setObject(1, studyId);
                    statement.executeQuery().close();
                }
                for (UUID candidate : candidates) {
                    futures.add(workers.submit(() -> {
                        ready.countDown();
                        if (!start.await(10, TimeUnit.SECONDS)) throw new IllegalStateException("Barreira não liberada");
                        return client.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port
                                        + "/api/studies/" + studyId + "/candidates/" + candidate + "/inclusion"))
                                .timeout(Duration.ofSeconds(30))
                                .header("Authorization", "Bearer " + token)
                                .POST(HttpRequest.BodyPublishers.noBody()).build(), HttpResponse.BodyHandlers.ofString());
                    }));
                }
                assertThat(ready.await(10, TimeUnit.SECONDS)).as("Todas as threads prontas").isTrue();
                start.countDown();
                // Só libera quando TODAS as requisições chegaram ao PostgreSQL.
                // FOR UPDATE também segura a FK da inclusão se o lock do service for removido:
                // nesse caso, todas leriam a vaga livre antes do commit (teste de regressão).
                awaitBlockedRequests(candidates.size());
            } finally {
                start.countDown();
                blocker.rollback();
            }
            List<HttpResponse<String>> responses = new ArrayList<>();
            for (var future : futures) responses.add(future.get(40, TimeUnit.SECONDS));
            return responses;
        }
    }

    private void awaitBlockedRequests(int requests) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(20);
        int blocked = 0;
        while (System.nanoTime() < deadline) {
            blocked = jdbc.queryForObject("select count(*) from pg_stat_activity where datname = current_database() "
                    + "and wait_event_type = 'Lock' and usename = current_user", Integer.class);
            if (blocked >= requests) return;
            Thread.sleep(25);
        }
        assertThat(blocked).as("Requisições simultâneas aguardando no PostgreSQL").isGreaterThanOrEqualTo(requests);
    }

    private long includedCount() {
        return jdbc.queryForObject("select count(*) from included_participants where study_id = ?", Long.class, studyId);
    }

    private void assertResponses(List<HttpResponse<String>> responses, int expectedCreated, String conflict) throws Exception {
        assertThat(responses).filteredOn(response -> response.statusCode() == 201).hasSize(expectedCreated);
        assertThat(responses).filteredOn(response -> response.statusCode() == 409).hasSize(responses.size() - expectedCreated);
        for (var response : responses) {
            var body = json.readTree(response.body());
            if (response.statusCode() == 201) {
                assertThat(body.path("studyId").asText()).isEqualTo(studyId.toString());
                assertThat(body.path("id").asText()).isNotBlank();
            } else {
                assertThat(body.path("message").asText()).contains(conflict);
            }
        }
    }

    private record Fixture(List<UUID> candidates, String token) {}
}
