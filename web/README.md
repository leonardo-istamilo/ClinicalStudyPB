# ClinicalStudyPB — Frontend Web

SPA React/TypeScript para administrador, pesquisador e coordenador. Os fluxos autenticados da Release 2 usam a API Spring Boot e persistem no PostgreSQL. Use dados fictícios nos cadastros e avaliações. [Guia principal](../README.md) · [Contratos do backend](../backend/README.md#referência-da-api)

## Estrutura e configuração

| Diretório | Responsabilidade |
|---|---|
| `src/app/Routes.tsx` | React Router, rotas protegidas e composição dos providers. |
| `src/features/auth`, `users` | Login, sessão, permissões, gerenciamento de usuários. |
| `src/features/studies` | Estudos/equipe, critérios, visitas e atividades previstas, agenda, resultados, histórico e retirada. |
| `src/features/candidates` | Cadastro/lista/detalhes, avaliação, consentimento e inclusão. |
| `src/features/dashboard`, `reports` | Indicadores por estudo e relatório com impressão. |
| `src/shared` | Layout, componentes comuns, cliente HTTP e serviços transversais. |
| `tests/`, `e2e/` | Testes Node e fluxos Playwright. Os testes Vitest ficam junto das features. |

O [lockfile](package-lock.json) fixa React 19.3.1, React Router DOM 7.18.4, TypeScript 5.9.3, Vite 8.3.4, Tailwind 4.3.3, Vitest 5.0.5 e Playwright 1.65.1. Use Node 24 como em [`.nvmrc`](.nvmrc) e npm. Inicie banco/API conforme o [guia principal](../README.md#4-instalação-e-execução-local). Em `web/`:

```powershell
Copy-Item .env.example .env.local
npm ci
npm run dev
```

No Linux use `cp .env.example .env.local`. Acesse `http://localhost:5173/login`. `VITE_API_BASE_URL` tem default `http://localhost:8080`. Ajuste `CORS_ORIGINS` no backend se mudar o host/porta do navegador. `VITE_RF07_STATUS_API_ENABLED` permanece no exemplo por histórico. O código atual não lê essa variável, então as transições autenticadas usam a API. Reinicie o Vite ao alterar a configuração.

## Sessão e tratamento de erros

A autenticação chama `POST /api/auth/login`, valida a resposta com `GET /api/auth/me` e mantém JWT e usuário em memória no [AuthProvider](src/features/auth/context/AuthProvider.tsx). F5 requer login novamente. O logout remove a sessão local. O cliente envia `Authorization: Bearer …` nas chamadas autenticadas. A sessão demonstrativa só está disponível em DEV e usa dados/ações locais onde implementados. Use as contas do seed para validar integração.

As rotas e menus reutilizam [access.ts](src/features/auth/access.ts). Um 401 encerra a sessão e redireciona para login nos fluxos autenticados que usam o tratamento central. Um 403 abre a tela de acesso negado quando tratado pelo guard/handler, ou aparece no contexto da operação. Erros de rede e 400/404/409/422 são tratados pelos fluxos com feedback e validações. RF10/RF11 tratam ausência de consentimento/inclusão separadamente de falhas de consulta. Se o POST de inclusão foi confirmado e a consulta seguinte falhar, a UI mantém o sucesso confirmado.

## Rotas e acesso

As rotas abaixo seguem [Routes.tsx](src/app/Routes.tsx). A = administrador, P = pesquisador, C = coordenador. O participante usa o app. Para profissionais, a API aplica vínculo ao estudo além da rota local. O responsável ou A administra **Equipe**, e somente essa equipe ou o responsável têm acesso profissional às operações protegidas.

| Rota web | Acesso e fluxo |
|---|---|
| `/login`, `/403` | Login e acesso negado. O fallback encaminha para login. |
| `/users`, `/users/new`, `/users/:userId/edit` | A. Busca, filtro, paginação, cadastro e edição de usuários. |
| `/studies`, `/studies/new`, `/studies/:studyId/edit` | Lista A/P/C. Cadastro/edição A/P, restrito ao responsável para edição por P. Transição de estado P/C. |
| `/studies/:studyId/team` | A ou P responsável. Vincula e revoga profissionais pelo e-mail da conta. |
| `/studies/:studyId/criteria` e finais `/new`, `/:criterionId/edit` | P/C consultam, P cria/edita. |
| `/studies/:studyId/visits` e finais `/new`, `/:visitId/edit`, `/:visitId/activities/new`, `/:visitId/activities/:activityId/edit` | Lista P/C e formulários P. Visitas e atividades de protocolo integradas à API real. |
| `/candidates`, `/candidates/new`, `/candidates/:candidateId/edit` | Lista P/C, cadastro C. Rota de edição restrita à demonstração local. |
| `/studies/:studyId/candidates/:candidateId`, `/candidates/:candidateId/eligibility` | P/C consultam, C registra avaliação, consentimento e inclusão. |
| `/studies/:studyId/scheduling`, `/studies/:studyId/scheduling/new` | P/C consultam. C agenda, registra situação e decide reagendamentos. |
| `/studies/:studyId/results`, `/studies/:studyId/results/new` | P/C consultam. P registra resultados fictícios em visitas realizadas. |
| `/studies/:studyId/participants`, `/studies/:studyId/participants/:participantId/history` | P/C consultam inclusões e histórico. C registra retirada direta ou decide pedido voluntário. |
| `/dashboard`, `/reports` | A/P/C. Seleção de estudo e consultas RF21/RF22. |

O ADMIN é admitido pela API nas rotas de consulta/processamento de pedidos RF19/RF20. As telas profissionais de agenda/participantes seguem os perfis da tabela. O vínculo de uma conta participante à inclusão é feito pelo [endpoint do RF17](../backend/README.md#referência-da-api).

## Integrações e fluxos

As rotas web acima são navegação do navegador. O cliente HTTP consome os endpoints abaixo, com `S` representando `/api/studies/{studyId}`. Métodos, esquemas e permissões completos estão no [catálogo backend](../backend/README.md#referência-da-api).

| Fluxo | Endpoints consumidos e comportamento |
|---|---|
| Usuários e estudos | `/api/users`, `/api/studies`, `S/status` e `S/team`. Listas paginadas, gerenciamento de equipe e ações de estado com confirmação. |
| Critérios/protocolo | `S/criteria`, `S/visits` e `S/visits/{visitId}/activities`. Cadastro e edição persistem na API em sessão autenticada. |
| Recrutamento | `S/candidates` e detalhes com `/evaluations`, `/consent` e `/inclusion`. A lista agrega candidatos dos estudos acessíveis; detalhes usam o ID do estudo. Inclusão valida elegibilidade, consentimento e vagas também no servidor. |
| Agenda/situação (RF12/RF13) | `S/included-participants` e `S/scheduled-visits` com `/{scheduledVisitId}/status`. Recarrega após mudanças e descarta respostas antigas do mesmo estudo para manter a agenda atualizada. |
| Avaliações/histórico (RF14/RF15) | `S/scheduled-visits/{scheduledVisitId}/results` e `S/included-participants/{participantId}/history`. Registro por atividade prevista da visita realizada. Filtros de situação, período e busca por visita, atividade ou resultado na timeline. |
| Retirada (RF16/RF20) | `S/included-participants/{participantId}/withdrawal`, `S/withdrawal-requests`, `S/withdrawal-requests/{requestId}/process`. Mostra situação do pedido e decisões, preservando o histórico após efetivação. |
| Presença/reagendamento (RF19) | `S/visit-confirmations`, `S/reschedule-requests`, `S/reschedule-requests/{requestId}/process`. Aprovação aplica a nova data; rejeição mantém a data. A agenda atualiza os dados após a decisão. |
| Painel (RF21) | `GET S/indicators`. Candidatos, incluídos, vagas/ocupação e situações de visita, com atualização, vazio e falha. |
| Relatório (RF22) | `GET S/reports/recruitment-follow-up`. Recrutamento, acompanhamento, distribuição por visita prevista, retirada e impressão via `window.print()`. Use **Salvar como PDF** no diálogo do navegador para exportar. |

Painel e relatório carregam todas as páginas de estudos autorizados antes da seleção e aceitam `?studyId=UUID` para o estudo disponível no seletor. O teste de paginação R21 usou 103 estudos, com seleção após a primeira página. Salvar o endereço não persiste a sessão. [QA R21](../docs/qa/r2-final/README.md)

## 8. Comandos e testes

```powershell
npm test
npm run lint
npm run build
npm run test:e2e:types
```

`npm test` executa Vitest e `node:test` em `tests/*.test.mjs`. Use `npm run test:watch` para o Vitest interativo. O Vite usa `--configLoader runner` nos comandos de execução e build. A prévia do build é `npm run preview`.

Para Playwright, com Java 21/Maven acessíveis, inicie na raiz `docker compose -f docker-compose.qa.yml up -d --wait`. De volta a `web/`, execute `npx playwright install chromium` (no Linux, `npx playwright install --with-deps chromium` se for preciso instalar libs do sistema) e `npm run test:e2e`. O [executor](e2e/run.mjs) empacota o backend, compila os tipos e gera build web com URL QA. O [Playwright](playwright.config.ts) inicia API em `127.0.0.1:18080` e prévia em `127.0.0.1:4173`. Evite ocupação das portas, uso do banco dev e builds simultâneos. Relatórios gerados em `test-results/` e `playwright-report/`.

R21 registrou **464 Vitest + 67 Node**, **14 E2E web**, lint, tipos e build aprovados. Um cenário Android foi ignorado no run web e aprovado separadamente. [Relatório e XML](../docs/qa/r2-final/README.md)

O [histórico R02/R04](../docs/qa/README.md#registro-das-rodadas-e-fontes) identifica as contagens das Sprints 1/2. O histórico da Sprint 3 inclui [acompanhamento #3870](../docs/qa/pbi27-task3870-e2e/README.md), [retirada #3855](../docs/qa/pbi24-task3855-rf16/README.md) e [vínculo/escopo #3871](../docs/qa/pbi27-task3871-regressao/README.md). A [correção do PR #88](../docs/qa/pr88/comentario-pr-88.md) preserva os testes de regressão de respostas concorrentes da agenda.
