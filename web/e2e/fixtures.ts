import { randomUUID } from "node:crypto";
import { test as base, expect } from "@playwright/test";
import { hash } from "bcryptjs";
import { Client } from "pg";
import { database } from "./environment";

type Scenario = {
  db: Client;
  studyId: string;
  participantId: string;
  plannedVisitId: string;
  coordinatorId: string;
  coordinatorEmail: string;
  researcherEmail: string;
  outsiderEmail: string;
  adminEmail: string;
  password: string;
  participantName: string;
  visitName: string;
  studyTitle: string;
  emptyStudyId: string;
  emptyStudyTitle: string;
  participantEmail: string;
};

export const test = base.extend<{ scenario: Scenario; taskId: string; withEmptyStudy: boolean }>({
  taskId: ["3870", { option: true }],
  withEmptyStudy: [false, { option: true }],
  scenario: async ({ browserName, taskId, withEmptyStudy }, provide) => {
    // Referência explícita ao navegador garante execução somente como fixture E2E.
    expect(browserName).toBe("chromium");
    const db = new Client(database);
    await db.connect();
    const ids = { coordinator: randomUUID(), researcher: randomUUID(), outsider: randomUUID(), admin: randomUUID(), study: randomUUID(),
      candidate: randomUUID(), participant: randomUUID(), planned: randomUUID() };
    const suffix = randomUUID().slice(0, 8);
    const password = `Ficticia${taskId}!${suffix}`;
    const coordinatorEmail = `e2e-${taskId}-coord-${suffix}@example.test`;
    const researcherEmail = `e2e-${taskId}-pesq-${suffix}@example.test`;
    const outsiderEmail = `e2e-${taskId}-externo-${suffix}@example.test`;
    const adminEmail = `e2e-${taskId}-admin-${suffix}@example.test`;
    const participantEmail = `e2e-${taskId}-participant-${suffix}@example.test`;
    const portalUserId = randomUUID();
    const emptyStudyId = randomUUID();
    const studyTitle = `Estudo fictício E2E ${taskId} ${suffix}`;
    const emptyStudyTitle = `Estudo vazio E2E ${taskId} ${suffix}`;
    const studyIds = withEmptyStudy ? [ids.study, emptyStudyId] : [ids.study];
    const userIds = [ids.coordinator, ids.researcher, ids.outsider, ids.admin, portalUserId];
    const participantName = `Participante fictício E2E ${taskId} ${suffix}`;
    const visitName = `Visita fictícia E2E ${taskId} ${suffix}`;
    try {
      const actual = await db.query<{ name: string }>("select current_database() as name");
      expect(actual.rows[0].name).toBe("clinicalstudypb_qa");
      const passwordHash = await hash(password, 10);
      await db.query("BEGIN");
      await db.query(`insert into users (id, name, email, password_hash, role) values
        ($1, $6, $2, $3, 'COORDENADOR'),
        ($4, $7, $5, $3, 'PESQUISADOR')`,
      [ids.coordinator, coordinatorEmail, passwordHash, ids.researcher, researcherEmail,
        `Coordenador fictício E2E ${taskId}`, `Pesquisador fictício E2E ${taskId}`]);
      await db.query(`insert into users(id, name, email, password_hash, role) values
        ($1, 'Pesquisador externo fictício', $2, $3, 'PESQUISADOR'),
        ($4, 'Administrador fictício', $5, $3, 'ADMIN')`,
      [ids.outsider, outsiderEmail, passwordHash, ids.admin, adminEmail]);
      await db.query("insert into users(id, name, email, password_hash, role) values ($1, $2, $3, $4, 'PARTICIPANTE')",
        [portalUserId, participantName, participantEmail, passwordHash]);
      await db.query(`insert into studies
        (id, title, objective, responsible_id, start_date, end_date, participant_limit, status)
        values ($1, $2, 'Massa fictícia para acompanhamento E2E', $3, current_date,
        current_date + 30, 5, 'EXECUCAO')`,
      [ids.study, studyTitle, ids.researcher]);
      if (withEmptyStudy) {
        await db.query(`insert into studies
          (id, title, objective, responsible_id, start_date, end_date, participant_limit, status)
          values ($1, $2, 'Controle vazio QA', $3, current_date, current_date + 30, 5, 'EXECUCAO')`,
        [emptyStudyId, emptyStudyTitle, ids.researcher]);
      }
      await db.query(`insert into study_team(study_id, user_id, granted_by_id)
        select id, $2, $3 from studies where id = any($1::uuid[])`,
      [studyIds, ids.coordinator, ids.researcher]);
      await db.query("insert into candidates (id, study_id, code, name) values ($1, $2, $3, $4)",
        [ids.candidate, ids.study, `E2E${taskId}-${suffix}`, participantName]);
      await db.query(`insert into candidate_evaluations (id, candidate_id, eligibility_result)
        values ($1, $2, 'ELEGIVEL')`, [randomUUID(), ids.candidate]);
      await db.query(`insert into candidate_consents (id, candidate_id, decision, registered_by, note)
        values ($1, $2, 'ACEITO', $3, 'Aceite exclusivamente fictício para E2E')`,
      [randomUUID(), ids.candidate, ids.coordinator]);
      await db.query("insert into included_participants (id, study_id, candidate_id, user_id) values ($1, $2, $3, $4)",
        [ids.participant, ids.study, ids.candidate, portalUserId]);
      await db.query(`insert into planned_visits (id, study_id, name, visit_order, relative_day)
        values ($1, $2, $3, 1, 7)`, [ids.planned, ids.study, visitName]);
      await db.query("COMMIT");
      await provide({ db, studyId: ids.study, participantId: ids.participant, plannedVisitId: ids.planned,
        coordinatorId: ids.coordinator, coordinatorEmail, researcherEmail, outsiderEmail, adminEmail,
        password, participantName, visitName, studyTitle, emptyStudyId, emptyStudyTitle, participantEmail });
    } finally {
      try {
        await db.query("ROLLBACK");
        await db.query("BEGIN");
        // Remove exclusivamente os IDs deste teste, inclusive em caso de asserção reprovada.
        await db.query("delete from participant_withdrawal_requests where included_participant_id = $1", [ids.participant]);
        for (const table of ["visit_confirmations", "visit_reschedule_requests"]) {
          await db.query(`delete from ${table} where scheduled_visit_id in
            (select id from scheduled_visits where study_id = $1)`, [ids.study]);
        }
        await db.query(`delete from visit_evaluation_results where scheduled_visit_id in
          (select id from scheduled_visits where study_id = $1)`, [ids.study]);
        await db.query(`delete from visit_status_history where scheduled_visit_id in
          (select id from scheduled_visits where study_id = $1)`, [ids.study]);
        await db.query("delete from scheduled_visits where study_id = $1", [ids.study]);
        await db.query("delete from visit_activities where study_id = $1", [ids.study]);
        await db.query("delete from planned_visits where study_id = $1", [ids.study]);
        await db.query("delete from included_participants where id = $1", [ids.participant]);
        await db.query("delete from candidate_consents where candidate_id = $1", [ids.candidate]);
        await db.query("delete from candidate_evaluations where candidate_id = $1", [ids.candidate]);
        await db.query("delete from candidates where id = $1", [ids.candidate]);
        await db.query("delete from studies where id = any($1::uuid[])", [studyIds]);
        await db.query("delete from users where id = any($1::uuid[])", [userIds]);
        await db.query("COMMIT");
        const remaining = await db.query<{ count: number }>(`select
          (select count(*) from studies where id = any($1::uuid[]))::int +
          (select count(*) from users where id = any($2::uuid[]))::int as count`,
        [studyIds, userIds]);
        expect(remaining.rows[0].count, "massa fictícia removida após o teste").toBe(0);
      } finally {
        await db.end();
      }
    }
  },
});

export { expect };
