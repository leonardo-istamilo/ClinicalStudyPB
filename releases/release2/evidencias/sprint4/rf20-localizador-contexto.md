# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: release2.spec.ts >> #4199 — solicitação pendente, efetivação web e histórico preservado
- Location: e2e\release2.spec.ts:177:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('row').filter({ hasText: 'Participante fictício E2E 4204 27ea1726' }).getByText('Retirado', { exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('row').filter({ hasText: 'Participante fictício E2E 4204 27ea1726' }).getByText('Retirado', { exact: true }) with timeout 10000ms
  - waiting for getByRole('row').filter({ hasText: 'Participante fictício E2E 4204 27ea1726' }).getByText('Retirado', { exact: true })

```

```yaml
- complementary:
  - text: ClinicalStudyPB
  - navigation "Navegação principal":
    - paragraph: Painel de controle
    - link "Candidatos":
      - /url: /candidates
    - link "Estudos clínicos":
      - /url: /studies
    - link "Relatórios":
      - /url: /reports
- banner:
  - paragraph:
    - text: Painel /
    - strong: Estudos
  - text: Coordenador fictício E2E 4204
  - button "Sair"
- main:
  - link "← Voltar para estudos":
    - /url: /studies
  - paragraph: Pesquisa / Estudos
  - heading "Participantes" [level=1]
  - paragraph: Estudo fictício E2E 4204 27ea1726
  - status:
    - text: Retirada de Participante fictício E2E 4204 27ea1726 efetivada com sucesso. 1 visita agendada foi cancelada.
    - button "Fechar mensagem": Fechar
  - button "Atualizar participantes e solicitações"
  - table:
    - rowgroup:
      - row "Participante Incluído em Situação Solicitação de retirada Ações":
        - columnheader "Participante"
        - columnheader "Incluído em"
        - columnheader "Situação"
        - columnheader "Solicitação de retirada"
        - columnheader "Ações"
    - rowgroup:
      - 'row "Participante fictício E2E 4204 27ea1726E2E4204-27ea1726 07/12/2026 Retirado em 07/12/2026 Solicitação efetivada Solicitada em 07/12/2026 Motivo: Retirada fictícia exclusiva para QA Processada em 07/12/2026 Ver histórico de Participante fictício E2E 4204 27ea1726 Retirada registrada"':
        - cell "Participante fictício E2E 4204 27ea1726E2E4204-27ea1726"
        - cell "07/12/2026"
        - cell "Retirado em 07/12/2026"
        - 'cell "Solicitação efetivada Solicitada em 07/12/2026 Motivo: Retirada fictícia exclusiva para QA Processada em 07/12/2026"':
          - text: Solicitação efetivada
          - paragraph: Solicitada em 07/12/2026
          - paragraph: "Motivo: Retirada fictícia exclusiva para QA"
          - paragraph: Processada em 07/12/2026
        - cell "Ver histórico de Participante fictício E2E 4204 27ea1726 Retirada registrada":
          - link "Ver histórico de Participante fictício E2E 4204 27ea1726":
            - /url: /studies/258fa8fe-2ae1-4467-b72f-9b4bbaaac5f6/participants/550a1403-ce2b-4bd3-bd05-3ff044e542b8/history
            - text: Ver histórico
          - text: Retirada registrada
  - paragraph: As retiradas são gravadas na API e permanecem após atualizar a página. As visitas já realizadas continuam no histórico do participante.
```

# Test source

```ts
  131 |   await expect(row(visits[0].name).getByText(/Presença confirmada/)).toBeVisible();
  132 | 
  133 |   for (const [visit, approve] of [[visits[1], true], [visits[2], false]] as const) {
  134 |     const requested = new Date(visit.original.getTime() + 86_400_000).toISOString();
  135 |     const url = `${apiURL}/api/me/visits/${visit.id}/reschedule-requests`;
  136 |     const data = { proposedAt: requested, reason: "Conflito fictício de horário" };
  137 |     const created = await request.post(url, { headers: participant, data });
  138 |     expect(created.status()).toBe(201);
  139 |     const { id } = await created.json();
  140 |     expect((await request.post(url, { headers: participant, data })).status()).toBe(409);
  141 |     const process = `${access}/reschedule-requests/${id}/process`;
  142 |     const decision = { decision: approve ? "APROVAR" : "REJEITAR" };
  143 |     expect((await request.patch(process, { headers: researcher, data: decision })).status()).toBe(403);
  144 |     expect((await request.patch(process, { headers: participant, data: decision })).status()).toBe(403);
  145 |     await page.reload();
  146 |     await login(page, scenario.coordinatorEmail, scenario.password);
  147 |     await row(visit.name).getByRole("button", { name: "Processar solicitação" }).click();
  148 |     const dialog = page.getByRole("dialog");
  149 |     await dialog.getByRole("radio", { name: approve ? "Aprovar reagendamento" : "Rejeitar solicitação" }).check();
  150 |     await dialog.getByRole("checkbox").check();
  151 |     const processed = page.waitForResponse((response) => response.url() === process && response.request().method() === "PATCH");
  152 |     await dialog.getByRole("button", { name: "Confirmar decisão" }).click();
  153 |     const response = await processed;
  154 |     expect(response.status(), await response.text()).toBe(200);
  155 |     const status = approve ? "APROVADA" : "REJEITADA";
  156 |     await expect(row(visit.name).getByText(approve ? "Reagendamento aprovado" : "Reagendamento rejeitado")).toBeVisible();
  157 |     expect((await request.patch(process, { headers: coordinator, data: decision })).status()).toBe(409);
  158 |     const mine = await request.get(`${apiURL}/api/me/reschedule-requests`, { headers: participant });
  159 |     expect(mine.status()).toBe(200);
  160 |     expect(await mine.json()).toContainEqual(expect.objectContaining({ id, status }));
  161 |     const portal = await request.get(`${apiURL}/api/me/visits`, { headers: participant });
  162 |     expect(portal.status()).toBe(200);
  163 |     const displayed = (await portal.json()).upcoming.find((item: { scheduledVisitId: string }) => item.scheduledVisitId === visit.id);
  164 |     const expectedDate = approve ? requested : visit.original.toISOString();
  165 |     expect(new Date(displayed.scheduledAt).toISOString()).toBe(expectedDate);
  166 |     const webDate = new Intl.DateTimeFormat("pt-BR", {
  167 |       dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo",
  168 |     }).format(new Date(expectedDate));
  169 |     await expect(row(visit.name).getByText(webDate, { exact: true })).toBeVisible();
  170 |     const saved = await scenario.db.query("select scheduled_at from scheduled_visits where id = $1", [visit.id]);
  171 |     expect(saved.rows[0].scheduled_at.toISOString()).toBe(expectedDate);
  172 |     console.log("RF19", JSON.stringify({ name: visit.name, status, previous: visit.original, current: expectedDate }));
  173 |   }
  174 |   await testInfo.attach("rf19-decisoes-web", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  175 | });
  176 | 
  177 | test("#4199 — solicitação pendente, efetivação web e histórico preservado", async ({ page, request, scenario }, testInfo) => {
  178 |   const { db, studyId, participantId, plannedVisitId } = scenario;
  179 |   const historicPlan = randomUUID();
  180 |   const historic = randomUUID();
  181 |   const pending = randomUUID();
  182 |   const activity = randomUUID();
  183 |   await db.query("insert into planned_visits(id, study_id, name, visit_order, relative_day) values ($1,$2,'Visita anterior fictícia',2,0)",
  184 |     [historicPlan, studyId]);
  185 |   await db.query(`insert into scheduled_visits(id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
  186 |     values ($1,$3,$4,$5,now() - interval '2 days','REALIZADA'), ($2,$3,$4,$6,now() + interval '2 days','AGENDADA')`,
  187 |   [historic, pending, studyId, participantId, historicPlan, plannedVisitId]);
  188 |   await db.query("insert into visit_activities(id, study_id, planned_visit_id, name, activity_order) values ($1,$2,$3,'Aferição fictícia',1)",
  189 |     [activity, studyId, historicPlan]);
  190 |   await db.query(`insert into visit_evaluation_results(id, scheduled_visit_id, visit_activity_id, planned_visit_id, result_value, recorded_at)
  191 |     values ($1,$2,$3,$4,'Resultado fictício QA',now())`, [randomUUID(), historic, activity, historicPlan]);
  192 |   const evaluation = async () => (await db.query("select * from visit_evaluation_results where scheduled_visit_id = $1", [historic])).rows;
  193 |   const original = await evaluation();
  194 |   const snapshot = async () => ({
  195 |     inclusion: (await db.query("select withdrawn_at, withdrawn_by_id from included_participants where id = $1", [participantId])).rows[0],
  196 |     visits: (await db.query("select status from scheduled_visits where id = any($1::uuid[]) order by scheduled_at", [[historic, pending]])).rows.map(row => row.status),
  197 |   });
  198 |   const initial = await snapshot();
  199 |   expect(initial).toEqual({ inclusion: { withdrawn_at: null, withdrawn_by_id: null }, visits: ["REALIZADA", "AGENDADA"] });
  200 |   const participant = await authenticate(request, scenario.participantEmail, scenario.password);
  201 |   const researcher = await authenticate(request, scenario.researcherEmail, scenario.password);
  202 |   const url = `${apiURL}/api/participant/studies/${studyId}/withdrawal-requests`;
  203 |   const data = { reason: "Retirada fictícia exclusiva para QA" };
  204 |   expect((await request.post(url, { headers: researcher, data })).status()).toBe(403);
  205 |   const created = await request.post(url, { headers: participant, data });
  206 |   expect(created.status()).toBe(201);
  207 |   const pendingRequest = await created.json();
  208 |   expect(pendingRequest.status).toBe("PENDENTE");
  209 |   expect(await snapshot()).toEqual(initial);
  210 |   expect((await request.post(url, { headers: participant, data })).status()).toBe(409);
  211 |   const process = `${apiURL}/api/studies/${studyId}/withdrawal-requests/${pendingRequest.id}/process`;
  212 |   const decision = { decision: "APROVAR" };
  213 |   expect((await request.patch(process, { headers: researcher, data: decision })).status()).toBe(403);
  214 |   expect((await request.patch(process, { headers: participant, data: decision })).status()).toBe(403);
  215 | 
  216 |   await page.goto(`/studies/${studyId}/participants`);
  217 |   const { token } = await login(page, scenario.coordinatorEmail, scenario.password);
  218 |   const row = page.getByRole("row").filter({ hasText: scenario.participantName });
  219 |   const processButton = row.getByRole("button", { name: `Processar solicitação de ${scenario.participantName}` });
  220 |   await expect(processButton).toBeVisible();
  221 |   await testInfo.attach("rf20-pendente", { body: await row.screenshot(), contentType: "image/png" });
  222 |   await processButton.click();
  223 |   const dialog = page.getByRole("dialog");
  224 |   await dialog.getByRole("radio", { name: "Efetivar retirada" }).check();
  225 |   await dialog.getByRole("checkbox").check();
  226 |   const processed = page.waitForResponse((response) => response.url() === process && response.request().method() === "PATCH");
  227 |   await dialog.getByRole("button", { name: "Confirmar decisão" }).click();
  228 |   const response = await processed;
  229 |   expect(response.status(), await response.text()).toBe(200);
  230 |   expect(await response.json()).toMatchObject({ status: "EFETIVADA", cancelledVisits: 1 });
> 231 |   await expect(row.getByText("Retirado", { exact: true })).toBeVisible();
      |                                                            ^ Error: expect(locator).toBeVisible() failed
  232 |   expect((await request.patch(process, { headers: { Authorization: `Bearer ${token}` }, data: decision })).status()).toBe(409);
  233 |   const mine = await request.get(`${url}/me`, { headers: participant });
  234 |   expect(mine.status()).toBe(200);
  235 |   expect(await mine.json()).toMatchObject({ id: pendingRequest.id, status: "EFETIVADA" });
  236 |   const final = await snapshot();
  237 |   expect(final).toEqual({
  238 |     inclusion: { withdrawn_at: expect.any(Date), withdrawn_by_id: scenario.coordinatorId },
  239 |     visits: ["REALIZADA", "CANCELADA"],
  240 |   });
  241 |   expect(await evaluation()).toEqual(original);
  242 |   await testInfo.attach("rf20-efetivada", { body: await row.screenshot(), contentType: "image/png" });
  243 |   console.log("RF20", JSON.stringify({ initial, requested: pendingRequest.status, final, preservedEvaluations: original.length }));
  244 | });
  245 | 
  246 | test("#3861 #3866 — API isola duas contas e reflete atualização e histórico", async ({ request, scenario }) => {
  247 |   const { db, studyId, emptyStudyId, participantId, plannedVisitId } = scenario;
  248 |   const userB = randomUUID();
  249 |   const candidateB = randomUUID();
  250 |   const inclusionB = randomUUID();
  251 |   const visit = randomUUID();
  252 |   const emailB = `e2e-b-${userB}@example.test`;
  253 |   const url = `${apiURL}/api/me`;
  254 |   try {
  255 |     await db.query(`insert into users(id, name, email, password_hash, role)
  256 |       select $1, 'Participante fictício B', $2, password_hash, 'PARTICIPANTE' from users where email = $3`,
  257 |     [userB, emailB, scenario.participantEmail]);
  258 |     await db.query("insert into candidates(id, study_id, code, name) values ($1,$2,$3,'Participante fictício B')",
  259 |       [candidateB, emptyStudyId, userB.slice(0, 12)]);
  260 |     await db.query("insert into included_participants(id, study_id, candidate_id, user_id) values ($1,$2,$3,$4)",
  261 |       [inclusionB, emptyStudyId, candidateB, userB]);
  262 |     await db.query(`insert into scheduled_visits(id, study_id, included_participant_id, planned_visit_id, scheduled_at, status)
  263 |       values ($1,$2,$3,$4,now() + interval '2 days','AGENDADA')`, [visit, studyId, participantId, plannedVisitId]);
  264 |     const a = await authenticate(request, scenario.participantEmail, scenario.password);
  265 |     const b = await authenticate(request, emailB, scenario.password);
  266 |     for (const [headers, ownStudy] of [[a, studyId], [b, emptyStudyId], [a, studyId]] as const) {
  267 |       const studies = await request.get(`${url}/studies`, { headers });
  268 |       expect(studies.status()).toBe(200);
  269 |       expect(await studies.json()).toEqual([expect.objectContaining({ studyId: ownStudy })]);
  270 |     }
  271 |     expect((await request.get(`${url}/studies`)).status()).toBe(401);
  272 |     const professional = await authenticate(request, scenario.coordinatorEmail, scenario.password);
  273 |     expect((await request.get(`${url}/visits`, { headers: professional })).status()).toBe(403);
  274 |     const readVisits = async (headers: typeof a) => {
  275 |       const response = await request.get(`${url}/visits`, { headers });
  276 |       expect(response.status()).toBe(200);
  277 |       return response.json();
  278 |     };
  279 |     expect(await readVisits(a)).toMatchObject({
  280 |       upcoming: [expect.objectContaining({ scheduledVisitId: visit, status: "AGENDADA" })],
  281 |       history: [],
  282 |     });
  283 |     expect(await readVisits(b)).toEqual({ upcoming: [], history: [] });
  284 |     await db.query("update scheduled_visits set status = 'REALIZADA', scheduled_at = now() - interval '1 day' where id = $1", [visit]);
  285 |     expect(await readVisits(a)).toMatchObject({
  286 |       upcoming: [],
  287 |       history: [expect.objectContaining({ scheduledVisitId: visit, status: "REALIZADA" })],
  288 |     });
  289 |     expect(await readVisits(b)).toEqual({ upcoming: [], history: [] });
  290 |     console.log("RF17/RF18 API", JSON.stringify({ studyA: studyId, studyB: emptyStudyId, before: "AGENDADA", after: "REALIZADA" }));
  291 |   } finally {
  292 |     await db.query("delete from included_participants where id = $1", [inclusionB]);
  293 |     await db.query("delete from candidates where id = $1", [candidateB]);
  294 |     await db.query("delete from users where id = $1", [userB]);
  295 |   }
  296 | });
  297 | 
```