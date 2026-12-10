package br.edu.uepb.clinicalstudypb.candidate;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;

import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** Upgrade de um schema V21 com dados históricos; usa somente o banco exclusivo de QA. */
class V22MigrationIT {
    @Test
    void upgradesExistingHistoryAndAllowsOnlyOnePendingRequest() throws Exception {
        String url = System.getenv().getOrDefault("QA_DB_URL", "jdbc:postgresql://localhost:55432/clinicalstudypb_qa");
        if (!url.endsWith("/clinicalstudypb_qa")) throw new IllegalArgumentException("Exige banco clinicalstudypb_qa");
        String user = System.getenv().getOrDefault("QA_DB_USER", "qa");
        String password = System.getenv().getOrDefault("QA_DB_PASSWORD", "qa");
        String schema = "qa_v22_" + UUID.randomUUID().toString().replace("-", "");
        try (var connection = DriverManager.getConnection(url, user, password)) {
            try {
                Flyway.configure().dataSource(url, user, password).schemas(schema).defaultSchema(schema).target("21").load().migrate();
                connection.setSchema(schema);
                try (var sql = connection.createStatement()) {
                    sql.execute("""
                        insert into users(id,name,email,password_hash,role) values
                        ('00000000-0000-0000-0000-000000000001','QA','migration@example.test','ficticio','PESQUISADOR');
                        insert into studies(id,title,objective,responsible_id,start_date,end_date,participant_limit,status)
                        values ('00000000-0000-0000-0000-000000000002','QA V22','QA fictício',
                        '00000000-0000-0000-0000-000000000001',current_date,current_date+30,2,'EXECUCAO');
                        insert into candidates(id,study_id,code,name) values
                        ('00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000002','A','QA A'),
                        ('00000000-0000-0000-0000-000000000004','00000000-0000-0000-0000-000000000002','B','QA B');
                        insert into included_participants(id,study_id,candidate_id) values
                        ('00000000-0000-0000-0000-000000000005','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000003'),
                        ('00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000004');
                        update included_participants set withdrawn_at='2026-12-01T12:00:00Z',
                        withdrawn_by_id='00000000-0000-0000-0000-000000000001' where id='00000000-0000-0000-0000-000000000005';
                        insert into participant_withdrawal_requests(id,included_participant_id,requested_by_id,status,requested_at,processed_by_id,processed_at)
                        values ('00000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000005',
                        '00000000-0000-0000-0000-000000000001','PENDENTE',now(),null,null),
                        ('00000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000006',
                        '00000000-0000-0000-0000-000000000001','REJEITADA','2026-12-01T12:00:00Z',
                        '00000000-0000-0000-0000-000000000001','2026-12-01T12:00:00Z');
                        """);
                    var result = Flyway.configure().dataSource(url, user, password).schemas(schema).defaultSchema(schema).target("22").load().migrate();
                    assertThat(result.migrationsExecuted).isEqualTo(1);
                    try (var rows = sql.executeQuery("select status, processed_at = p.withdrawn_at as same_time, processed_by_id = p.withdrawn_by_id as same_actor from participant_withdrawal_requests r join included_participants p on p.id=r.included_participant_id where r.id='00000000-0000-0000-0000-000000000007'")) {
                        assertThat(rows.next()).isTrue();
                        assertThat(rows.getString("status")).isEqualTo("EFETIVADA");
                        assertThat(rows.getBoolean("same_time")).isTrue();
                        assertThat(rows.getBoolean("same_actor")).isTrue();
                    }
                    try (var rows = sql.executeQuery("select status, requested_at = processed_at as preserved from participant_withdrawal_requests where id='00000000-0000-0000-0000-000000000008'")) {
                        assertThat(rows.next()).isTrue();
                        assertThat(rows.getString("status")).isEqualTo("REJEITADA");
                        assertThat(rows.getBoolean("preserved")).isTrue();
                    }
                    String pending = "insert into participant_withdrawal_requests(id,included_participant_id,requested_by_id,status,requested_at) values ('%s','00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000001','PENDENTE',now())";
                    sql.execute(pending.formatted(UUID.randomUUID()));
                    assertThatThrownBy(() -> sql.execute(pending.formatted(UUID.randomUUID())))
                            .isInstanceOf(SQLException.class).extracting(error -> ((SQLException) error).getSQLState()).isEqualTo("23505");
                    assertThat(Flyway.configure().dataSource(url, user, password).schemas(schema).defaultSchema(schema).target("22").load().migrate().migrationsExecuted).isZero();
                }
            } finally {
                connection.setSchema("public");
                try (var sql = connection.createStatement()) {
                    sql.execute("drop schema if exists " + schema + " cascade");
                }
            }
        }
    }
}
