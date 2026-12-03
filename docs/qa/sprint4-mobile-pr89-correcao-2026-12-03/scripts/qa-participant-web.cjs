const { chromium, expect } = require('../../web/node_modules/@playwright/test');
const { Client } = require('../../web/node_modules/pg');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const api = 'http://127.0.0.1:18081';
const app = 'http://localhost:18082';
const outputDir = path.resolve(process.env.QA_OUTPUT_DIR || path.join(__dirname, '../../backend/target/review89-r17'));
fs.mkdirSync(outputDir, { recursive: true });
const results = [];
const record = (name, details = {}) => { results.push({ name, result: 'PASS', ...details }); console.log(JSON.stringify(results.at(-1))); };
async function request(route, body, token, method = 'POST') {
  const r = await fetch(api + route, { method, headers: {
    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const payload = await r.json().catch(() => null);
  return { status: r.status, payload };
}
async function main() {
  const swagger = await (await fetch(api + '/v3/api-docs')).json();
  expect(swagger.paths['/api/auth/login'].post).toBeTruthy();
  expect(swagger.paths['/api/auth/me'].get).toBeTruthy();
  expect(Object.keys(swagger.components.schemas.LoginResponse.properties).sort()).toEqual(['expiresAt','token','type','user']);
  record('Swagger: contrato LoginRequest/LoginResponse e /auth/me conferidos');
  expect((await request('/api/auth/login', {})).status).toBe(400);
  expect((await request('/api/auth/login', { email: 'participante@clinicalstudypb.local', password: 'incorreta' })).status).toBe(401);
  const login = await request('/api/auth/login', { email: 'participante@clinicalstudypb.local', password: 'Senha@123' });
  expect(login.status).toBe(200);
  expect(login.payload.user.role).toBe('PARTICIPANTE');
  expect((await request('/api/auth/me', undefined, login.payload.token, 'GET')).status).toBe(200);
  record('API real: DataSeeder autentica; login 400/401 e /auth/me 200');
  const cors = await fetch(api + '/api/auth/login', { method: 'OPTIONS', headers: {
    Origin: app, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,authorization',
  } });
  expect(cors.headers.get('access-control-allow-origin')).toBe(app);
  record('CORS: preflight permite origem do Expo configurada e Authorization');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const browserErrors = [];
  page.on('pageerror', e => browserErrors.push(e.message));
  page.on('console', message => {
    if (message.type() === 'error' && message.text().includes('Unexpected text node')) browserErrors.push(message.text());
  });
  const db = new Client({ host: '127.0.0.1', port: 55432, database: 'clinicalstudypb_qa', user: 'qa', password: 'qa' });
  await db.connect();
  try {
    expect((await db.query('select current_database() as name')).rows[0].name).toBe('clinicalstudypb_qa');
    const old = (await db.query("select id from studies where title='Estudo QA PR89'")).rows.map(r=>r.id);
    if (old.length) {
      for (const table of ['visit_confirmations','visit_reschedule_requests','visit_status_history','visit_evaluation_results'])
        await db.query(`delete from ${table} where scheduled_visit_id in(select id from scheduled_visits where study_id=any($1::uuid[]))`,[old]);
      await db.query('delete from participant_withdrawal_requests where included_participant_id in(select id from included_participants where study_id=any($1::uuid[]))',[old]);
      for (const table of ['scheduled_visits','visit_activities','planned_visits','included_participants','candidates','study_team'])
        await db.query(`delete from ${table} where study_id=any($1::uuid[])`,[old]);
      await db.query('delete from studies where id=any($1::uuid[])',[old]);
    }
    await page.goto(app + '/studies');
    await expect(page.getByTestId('login-button')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/');
    await page.getByTestId('login-button').click();
    await expect(page.getByText('Preencha o e-mail e a senha.')).toBeVisible();
    await page.getByTestId('login-email').fill('participante@clinicalstudypb.local');
    await page.getByTestId('login-password').fill('errada');
    await page.getByTestId('login-button').click();
    await expect(page.getByText('E-mail ou senha inválidos.')).toBeVisible();
    await page.getByTestId('login-password').fill('Senha@123');
    await page.getByTestId('login-button').click();
    await expect(page.getByText('Nenhum estudo encontrado')).toBeVisible();
    record('Expo Web: rota sem sessão, campos vazios, credencial inválida, login real e lista vazia');
    const researcher = (await db.query("select id from users where email='pesquisador@clinicalstudypb.local'")).rows[0].id;
    const coord = (await db.query("select id from users where email='coordenador@clinicalstudypb.local'")).rows[0].id;
    const ids = { study: randomUUID(), candidate: randomUUID(), participant: randomUUID(), planned1: randomUUID(), planned2: randomUUID(), planned3: randomUUID(), visit1: randomUUID(), visit2: randomUUID(), visit3: randomUUID() };
    await db.query("insert into studies(id,title,objective,responsible_id,start_date,end_date,participant_limit,status) values($1,'Estudo QA PR89','Integração real mobile',$2,'2026-01-01','2032-12-31',10,'EXECUCAO')",[ids.study,researcher]);
    await db.query('insert into study_team(study_id,user_id,granted_by_id) values($1,$2,$3)',[ids.study,coord,researcher]);
    await db.query("insert into candidates(id,study_id,code,name) values($1,$2,'QA89','Participante QA PR89')",[ids.candidate,ids.study]);
    await db.query('insert into included_participants(id,study_id,candidate_id,user_id) values($1,$2,$3,$4)',[ids.participant,ids.study,ids.candidate,login.payload.user.id]);
    for(let i=1;i<=3;i++) {
      await db.query('insert into planned_visits(id,study_id,name,visit_order,relative_day) values($1,$2,$3,$4,$4)',[ids['planned'+i],ids.study,'Visita QA89 '+i,i]);
      await db.query("insert into scheduled_visits(id,study_id,included_participant_id,planned_visit_id,scheduled_at,status) values($1,$2,$3,$4,$5,$6)",[ids['visit'+i],ids.study,ids.participant,ids['planned'+i],i===3?'2026-01-01T12:00:00Z':'2030-01-0'+i+'T12:00:00Z',i===3?'REALIZADA':'AGENDADA']);
    }
    await page.reload();
    await expect(page.getByText('Estudo QA PR89',{exact:true})).toBeVisible();
    record('Expo Web: restaura sessão em /auth/me e consulta estudos reais');
    const tab = async name => {
      const button = page.getByRole('tab', { name: new RegExp(name) });
      await button.click();
      await page.waitForURL(app + (name === 'Meus Estudos' ? '/studies' : '/visits'));
      await expect(button).toHaveAttribute('aria-selected', 'true');
    };
    await tab('Minhas Visitas');
    await expect(page.getByTestId('upcoming-visits')).toBeVisible();
    await expect(page.getByTestId('visits-history')).toBeVisible();
    await page.getByTestId('confirm-visit-'+ids.visit1).click();
    await expect(page.getByText('Presença confirmada com sucesso.')).toBeVisible();
    record('Expo Web: próximas visitas, histórico e confirmação de presença persistida');
    await page.getByTestId('open-reschedule-'+ids.visit2).click();
    await page.getByTestId('reschedule-date-'+ids.visit2).fill('15/01/2030');
    await page.getByTestId('reschedule-time-'+ids.visit2).fill('14:30');
    await page.getByTestId('reschedule-reason-'+ids.visit2).fill('QA PR89');
    await page.getByTestId('submit-reschedule-'+ids.visit2).click();
    await expect(page.getByText('Reagendamento: Pendente.')).toBeVisible();
    record('Expo Web: solicitação real de reagendamento com feedback e situação pendente');
    const coordinator = await request('/api/auth/login', {email:'coordenador@clinicalstudypb.local',password:'Senha@123'});
    const list = await request('/api/me/reschedule-requests',undefined,login.payload.token,'GET');
    const reschedule = list.payload.find(r=>r.scheduledVisitId===ids.visit2);
    const processed = await request(`/api/studies/${ids.study}/reschedule-requests/${reschedule.id}/process`,{decision:'APROVAR'},coordinator.payload.token,'PATCH');
    expect(processed.status).toBe(200);
    await tab('Meus Estudos');
    await tab('Minhas Visitas');
    await expect(page.getByText('Reagendamento: Aprovada.')).toBeVisible();
    const updatedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(processed.payload.proposedAt));
    await expect(page.getByTestId('visit-card-'+ids.visit2).getByText('Data e horário: '+updatedDate)).toBeVisible();
    record('MOB89-QA-02 corrigido: retornar à aba consulta aprovação e data atualizadas');
    await page.screenshot({path:path.join(outputDir,'visitas-atualizadas.png'),fullPage:true});
    await page.reload();
    await expect(page.getByText('Reagendamento: Aprovada.')).toBeVisible();

    const nextRequest = await request(`/api/me/visits/${ids.visit2}/reschedule-requests`, { proposedAt: '2030-01-20T17:30:00Z', reason: 'Verificação temporal QA' }, login.payload.token);
    expect(nextRequest.status).toBe(201);
    // Simulate the original appointment passing, keeping the API request pending.
    await db.query("update scheduled_visits set scheduled_at=now()-interval '1 day' where id=$1", [ids.visit2]);
    await tab('Meus Estudos');
    await tab('Minhas Visitas');
    const historyCard = page.getByTestId('visits-history').getByTestId('visit-card-'+ids.visit2);
    await expect(historyCard.getByText('Reagendamento: Pendente.')).toBeVisible();
    await expect(historyCard.getByTestId('confirm-visit-'+ids.visit2)).toHaveCount(0);
    await expect(historyCard.getByTestId('open-reschedule-'+ids.visit2)).toHaveCount(0);
    await expect(page.getByTestId('upcoming-visits').getByTestId('visit-card-'+ids.visit2)).toHaveCount(0);
    record('MOB89-QA-03 corrigido: visita vencida mantém solicitação pendente no histórico, sem ações');
    await page.screenshot({path:path.join(outputDir,'historico-reagendamento-pendente.png'),fullPage:true});
    await tab('Meus Estudos');
    await page.getByTestId('withdrawal-open-'+ids.study).click();
    await page.getByTestId('withdrawal-reason-'+ids.study).fill('Retirada QA PR89');
    await page.getByTestId('withdrawal-submit-'+ids.study).click();
    await expect(page.getByText('Solicitação de retirada pendente de análise.')).toBeVisible();
    const withdrawal = await request(`/api/participant/studies/${ids.study}/withdrawal-requests/me`,undefined,login.payload.token,'GET');
    const withdrawn = await request(`/api/studies/${ids.study}/withdrawal-requests/${withdrawal.payload.id}/process`,{decision:'APROVAR'},coordinator.payload.token,'PATCH');
    expect(withdrawn.status).toBe(200);
    await tab('Minhas Visitas');
    await tab('Meus Estudos');
    await expect(page.getByText('Retirada efetivada.')).toBeVisible();
    await expect(page.getByText('Participação encerrada')).toBeVisible();
    record('Expo Web: retirada voluntária, confirmação, processamento pela equipe e estudo atualizado');
    await db.query('update users set active=false where id=$1',[login.payload.user.id]);
    await page.getByRole('tab', { name: /Minhas Visitas/ }).click();
    await expect(page.getByTestId('login-button')).toBeVisible();
    await expect(page.getByText('Sua sessão expirou. Entre novamente.')).toBeVisible();
    const persisted = await page.evaluate(()=>Boolean(sessionStorage.getItem('clinicalstudypb.auth-session')));
    expect(persisted).toBe(false);
    expect(new URL(page.url()).pathname).toBe('/');
    record('MOB89-QA-01 corrigido: 401 limpa token e redireciona ao login');
    await page.screenshot({path:path.join(outputDir,'sessao-invalidada-401.png'),fullPage:true});
    await db.query('update users set active=true where id=$1',[login.payload.user.id]);
    await page.getByTestId('login-email').fill('participante@clinicalstudypb.local');
    await page.getByTestId('login-password').fill('Senha@123');
    await page.getByTestId('login-button').click();
    await expect(page.getByText('Retirada efetivada.')).toBeVisible();
    await page.getByTestId('logout-button').click();
    await expect(page.getByTestId('login-button')).toBeVisible();
    await page.goBack();
    await page.goto(app+'/studies');
    await expect(page.getByTestId('login-button')).toBeVisible();
    expect(await page.evaluate(()=>sessionStorage.getItem('clinicalstudypb.auth-session'))).toBe(null);
    record('Expo Web: logout limpa token; voltar e acesso direto não reabrem a área protegida');
    expect(browserErrors).toEqual([]);
    record('Interface sem erros JavaScript ou aviso Unexpected text node; nenhuma intervenção no toast');
  } finally { await db.end(); await browser.close(); fs.writeFileSync(path.join(outputDir,'mobile-api-real.json'),JSON.stringify(results,null,2)); }
}
main().catch(e=>{ console.error(e); process.exitCode=1; });
