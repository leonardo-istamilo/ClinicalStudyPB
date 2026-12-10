# Backend — ClinicalStudyPB

API REST compartilhada pela [web](../web/README.md) e pelo [aplicativo do participante](../mobile/README.md). A Release 2 atende RF01–RF22 com dados fictícios e mantém a trilha de acompanhamento dos estudos.

## Arquitetura e tecnologias

O código Java está em [br.edu.uepb.clinicalstudypb](src/main/java/br/edu/uepb/clinicalstudypb). Controllers recebem JSON, validam DTOs e aplicam autorização. Services executam regras e transações. Repositories usam Spring Data JPA e o acesso à equipe usa `JdbcTemplate`. A API entrega DTOs, e as alterações no esquema são aplicadas pelo Flyway antes da validação JPA.

| Pacotes | Responsabilidade |
|---|---|
| `auth`, `security`, `user` | Usuários, credenciais BCrypt, JWT, autenticação, escopo de estudo e equipe. |
| `study`, `criteria` | Metadados, transições e critérios dos estudos. |
| `candidate` | Candidatos, avaliações, consentimentos, inclusões, vínculo, retirada direta e solicitações. |
| `visit` | Protocolo, agenda, transições, resultados, confirmações e reagendamentos. |
| `participant`, `report` | Consultas do próprio participante, indicadores e relatório por estudo. |
| `config`, `exception` | Seed, OpenAPI, configurações transversais e erros HTTP. |

Java 21, Spring Boot 3.3.5, JPA, Spring Security, PostgreSQL JDBC 42.7.14, JJWT 0.11.5, springdoc 2.6.0 e JaCoCo 0.8.12. As dependências gerenciadas seguem o [pom](pom.xml). [Diagramas da Release 2](../releases/release2/diagramas/README.md)

## Configuração e execução local

Com Java 21, Maven no PATH e Docker Compose v2, execute na raiz `docker compose up -d --wait` e `mvn -f backend/pom.xml spring-boot:run`. A API atende em `http://localhost:8080`. A partir de `backend/`, execute `mvn spring-boot:run` ou use `mvn -DskipTests package` seguido de `java -jar target/clinicalstudypb-0.0.1-SNAPSHOT.jar`.

| Variável | Default/função |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5433/clinicalstudypb` |
| `DB_USER`, `DB_PASSWORD` | `clinical` / `clinical`, para desenvolvimento local. |
| `SERVER_PORT`, `SERVER_ADDRESS` | Porta default `8080` e endereço configurável pelo Spring. O executor E2E usa `127.0.0.1:18080`. |
| `JWT_SECRET` | Segredo local de assinatura, com no mínimo 32 bytes UTF-8. Defina valor próprio no processo quando necessário. |
| `JWT_EXPIRATION_MINUTES` | `120` minutos. |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:3000,http://localhost:8081`. Informe as origens reais dos clientes de navegador. |
| `SEED_ENABLED`, `SEED_PASSWORD` | `true` e `Senha@123` por padrão. O seed cria as contas fictícias ausentes, sem sobrescrever contas existentes. |

O [exemplo da raiz](../.env.example) serve de modelo para configuração local. O Compose lê seu próprio `.env`. Para Spring, exporte as variáveis do processo seguindo o [guia da raiz](../README.md#4-instalação-e-execução-local). A configuração comum está em [application.yml](src/main/resources/application.yml). `postgres-it` é um perfil **Maven**, usado na integração. O [Compose dev](../docker-compose.yml) usa banco persistente em 5433 e o [Compose QA](../docker-compose.qa.yml) usa banco descartável em `127.0.0.1:55432`. Ambos declaram PostgreSQL 16, enquanto a R21 usou PostgreSQL 18 temporário.

As quatro contas fictícias do [DataSeeder](src/main/java/br/edu/uepb/clinicalstudypb/config/DataSeeder.java) estão no [guia de execução](../README.md#4-instalação-e-execução-local). O seed grava usuários ativos com senha BCrypt. Estudos, equipe e participantes podem ser preparados com o [roteiro da demonstração](../README.md#5-demonstração-reproduzível).

## Autenticação e autorização

`POST /api/auth/login` recebe `email` e `password`. A resposta devolve o token, tipo `Bearer` e expiração. Envie `Authorization: Bearer <token>` para `GET /api/auth/me` e as rotas protegidas. O backend verifica assinatura/expiração e carrega o usuário ativo pelo e-mail do token. Logout é feito no cliente. No web o token fica em memória, e o mobile restaura sua sessão por SecureStore no Android/iOS ou `sessionStorage` no Expo Web.

A autorização por URL do estudo soma-se à do controller. Em rotas de estudo, o administrador tem acesso quando o endpoint aceita seu perfil. Pesquisador responsável tem acesso ao próprio estudo e profissionais ativos vinculados podem executar as ações do próprio papel. O responsável ou administrador gerencia a equipe por e-mail, com concessão idempotente e revogação com efeito na próxima requisição. O responsável não é removível como membro. A V19 guarda os vínculos em `study_team`. Nas rotas `/api/me` e nas solicitações do participante, o acesso é limitado ao vínculo da inclusão com a conta autenticada.

## Referência da API

Base de estudo `S = /api/studies/{studyId}`. Na tabela, **A** = administrador, **P** = pesquisador, **C** = coordenador e **M** = participante. Para ações em estudo, valem os limites de vínculo acima.

| RF | Métodos e caminhos | Perfis |
|---|---|---|
| RF01 | `POST/GET /api/users`, `GET/PUT/DELETE /api/users/{id}` | A. DELETE desativa o usuário. |
| RF02–03 | `POST /api/auth/login`, `GET /api/auth/me` | Login público e consulta autenticada de perfil. |
| RF04 | `GET /api/studies` e `GET S`. `POST /api/studies` e `PUT S`. | Leitura A/P/C. Escrita A/P, com criação em nome próprio e edição pelo responsável para P. |
| Equipe | `GET/PUT S/team`, `DELETE S/team/{userId}`. PUT recebe `email`. | A ou P responsável. |
| RF05 | `GET/POST S/criteria`, `PUT S/criteria/{criterionId}`. | Leitura P/C, escrita P. |
| RF06 | `GET/POST S/visits`, `PUT S/visits/{visitId}`, `GET/POST S/visits/{visitId}/activities`, `PUT S/visits/{visitId}/activities/{activityId}`. | Leitura P/C, escrita P. |
| RF07 | `PATCH S/status` com `status`. | P/C. |
| RF08 | `GET/POST S/candidates`, `GET S/candidates/{candidateId}`. | Leitura P/C, cadastro C. |
| RF09 | `GET/POST S/candidates/{candidateId}/evaluations`, `GET S/candidates/{candidateId}/evaluations/{evaluationId}`. | Leitura P/C, registro C. |
| RF10 | `GET/POST S/candidates/{candidateId}/consent`. | Leitura P/C, registro C. |
| RF11 | `POST S/candidates/{candidateId}/inclusion`, `GET S/included-participants`. | Inclusão C, leitura P/C. |
| RF12 | `GET/POST S/scheduled-visits`, `PUT S/scheduled-visits/{scheduledVisitId}`. | Leitura P/C, escrita C. |
| RF13 | `PATCH S/scheduled-visits/{scheduledVisitId}/status` e `GET S/scheduled-visits/{scheduledVisitId}/status-history`. | Transição C, histórico P/C. |
| RF14 | `GET/POST S/scheduled-visits/{scheduledVisitId}/results`. | Leitura P/C, registro P. |
| RF15 | `GET S/included-participants/{participantId}/history`. | P/C. |
| RF16 | `GET/POST S/included-participants/{participantId}/withdrawal`. | Leitura P/C, retirada C. |
| RF17 | `PUT S/included-participants/{participantId}/user`, `GET /api/me/studies`. | Vínculo C, portal M. |
| RF18 | `GET /api/me/visits`. | M. |
| RF19 | `POST/GET /api/me/visits/{scheduledVisitId}/confirmation`, `POST /api/me/visits/{scheduledVisitId}/reschedule-requests`, `GET /api/me/reschedule-requests`. | M. |
| RF19 | `GET S/visit-confirmations`, `GET S/reschedule-requests`, `PATCH S/reschedule-requests/{requestId}/process`. | Leitura A/P/C, decisão A/C. A agenda web expõe o fluxo aos perfis C/P com escrita de C. |
| RF20 | `POST /api/participant/studies/{studyId}/withdrawal-requests`, `GET /api/participant/studies/{studyId}/withdrawal-requests/me`. | M. |
| RF20 | `GET S/withdrawal-requests`, `PATCH S/withdrawal-requests/{requestId}/process`. | Leitura A/P/C, decisão A/C. A tela web de participantes é acessível a C/P, com decisão por C. |
| RF21 | `GET S/indicators`. | A/P/C. |
| RF22 | `GET S/reports/recruitment-follow-up`. | A/P/C. |

Use [Swagger](http://localhost:8080/swagger-ui.html) e [OpenAPI](http://localhost:8080/v3/api-docs) para DTOs e parâmetros. IDs são UUIDs. Estudos e usuários retornam páginas Spring, com `page` iniciado em 0, default de `size` 20 e máximo 100. Web combina as páginas para seletores que precisam de todos os estudos autorizados. Os horários de agenda usam instantes ISO 8601. Os clientes traduzem e formatam os dados para a interface.

**Vincular conta do participante.** Envie `{"userId":"UUID-da-conta"}` ao PUT do RF17 com JWT do coordenador vinculado. `participantId` é o ID da inclusão ativa do estudo. O usuário precisa existir, estar ativo e ter perfil `PARTICIPANTE`. Repetir o par retorna 200. Falta/UUID inválido retorna 400, ausência de registro 404, conflitos de vínculo 409 e perfil incorreto, inatividade ou retirada 422. O backend impõe unicidade de conta por estudo para esse vínculo. O procedimento pelo Swagger está no [roteiro de demonstração](../README.md#5-demonstração-reproduzível).

### Invariantes de negócio

- Estudos começam em `PLANEJAMENTO` e avançam para `RECRUTAMENTO`, `EXECUCAO` e `ENCERRADO` em sequência. O responsável é pesquisador ativo. Data final anterior à inicial é recusada.
- A avaliação exige uma resposta por critério do estudo. Falha em critério de inclusão ou atendimento a critério de exclusão produz `INELEGIVEL`, enquanto resposta ausente de decisão pode deixar a avaliação `PENDENTE`. O consentimento é simulado e único por candidato cadastrado em estudo em recrutamento.
- RF11 exige última avaliação `ELEGIVEL` e consentimento `ACEITO`. A inclusão usa bloqueio do estudo e valida unicidade e limite. O total histórico de inclusões ocupa vagas mesmo após retirada. RF21 e RF22 usam a mesma base de ocupação do RF11 e também mostram ativos e retirados separadamente onde aplicável.
- Agendamento requer inclusão ativa e visita prevista do mesmo estudo, sem duplicar a combinação. A situação `AGENDADA` pode avançar para `REALIZADA`, `AUSENTE` ou `CANCELADA`, com auditoria. RF14 exige visita realizada e atividade do protocolo correspondente, com um resultado por par agendamento/atividade.
- Confirmação ou pedido de nova data requer agendamento futuro da própria inclusão ativa. Confirmação repetida e pedido concorrente pendente geram 409. A aprovação muda a data para a proposta futura e remove a confirmação anterior se existir. A rejeição preserva a data. O estado e a decisão ficam consultáveis.
- Retirada direta ou aprovada preserva inclusão, resultados e histórico e cancela as visitas ainda agendadas com registro de transição. A retirada direta efetiva um pedido pendente na mesma transação, preservando a justificativa original do pedido. A V22 mantém pedidos anteriores e limita a um `PENDENTE` por inclusão, permitindo reenvio após `REJEITADA` se a inclusão estiver ativa. Bloqueios coordenam retirada direta e processamento concorrente.

### Erros e validações

`ApiError` entrega `timestamp`, `status`, `error`, `message`, `path` e detalhes de campos quando a validação os fornece. HTTP 400 cobre DTO/UUID/método de leitura do corpo inválido, 401 ausência de sessão válida ou credenciais inválidas, 403 perfil/vínculo insuficiente, 404 recurso ausente ou fora do identificador da rota, 405 método incompatível, 409 conflitos de estado/duplicidade/integridade e 422 violações de regra de negócio. Um 500 devolve mensagem genérica e registra o erro no servidor. [Handler](src/main/java/br/edu/uepb/clinicalstudypb/exception/GlobalExceptionHandler.java) · [Exemplos de QA](../docs/qa/README.md)

## Persistência e migrações

Hibernate usa `ddl-auto: validate` e `open-in-view: false`. Aplique a sequência [Flyway](src/main/resources/db/migration/) usando banco vazio ou versão compatível.

| Versão | Migration | Propósito |
|---|---|---|
| V1 | `create_users` | Usuários e perfis. |
| V2 | `create_studies` | Estudos e pesquisador responsável. |
| V3 | `create_study_criteria` | Critérios do estudo. |
| V4 | `create_candidates` | Candidatos vinculados a estudos. |
| V5 | `index_candidates_by_study` | Índice para acesso por estudo. |
| V6 | `create_candidate_evaluations` | Avaliações e respostas por critério. |
| V7 | `add_eligibility_result` | Resultado consolidado de elegibilidade. |
| V8 | `allow_pending_eligibility_answers` | Respostas/avaliação pendentes. |
| V9 | `create_planned_visits_and_activities` | Visitas de protocolo e atividades. |
| V10 | `create_included_participants` | Registro de inclusão e unicidade. |
| V11 | `create_candidate_consents` | Consentimento simulado. |
| V12 | `add_decision_user_note_to_candidate_consents` | Decisão, usuário e observação no consentimento. |
| V13 | `add_description_to_planned_visits` | Descrição da visita prevista. |
| V14 | `create_scheduled_visits` | Agendamentos individuais. |
| V15 | `create_visit_evaluation_results` | Resultados fictícios por atividade/agendamento. |
| V16 | `create_visit_status_history` | Auditoria de mudanças de situação das visitas. |
| V17 | `link_user_to_included_participants` | Vínculo opcional da inclusão com conta e unicidade por estudo. |
| V18 | `add_withdrawal_to_included_participants` | Autor, data e motivo de retirada na inclusão. |
| V19 | `study_team_access` | Vínculo e auditoria de concessão de profissionais ao estudo. |
| V20 | `create_participant_withdrawal_requests` | Pedidos de retirada voluntária. |
| V21 | `create_visit_confirmations_and_reschedule_requests` | Confirmações e pedidos de reagendamento. |
| V22 | `preserve_withdrawal_request_history` | Regulariza pedidos pendentes de inclusões já retiradas e restringe unicidade aos pedidos pendentes. |

## Testes e cobertura

JUnit, Mockito e Spring Test cobrem serviços, validação e controllers. `mvn -B -f backend/pom.xml verify` executa Surefire, produz `backend/target/site/jacoco/index.html` e verifica 80% de linhas no bundle, excluindo a classe de entrada declarada no pom. No perfil `postgres-it` o Failsafe executa os testes `*IT`, incluindo concorrência de inclusão e evolução V21 → V22, e JaCoCo verifica também 80% de linhas por classe `*Service`.

Na raiz, inicie um banco QA separado. Em PowerShell:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
$env:DB_URL='jdbc:postgresql://127.0.0.1:55432/clinicalstudypb_qa'
$env:DB_USER='qa'
$env:DB_PASSWORD='qa'
$env:RUN_RF12_DB_TESTS='true'
$env:RUN_RF14_DB_TESTS='true'
$env:RUN_RF15_DB_TESTS='true'
$env:RUN_RF16_DB_TESTS='true'
mvn -B -f backend/pom.xml -Ppostgres-it verify
```

No Linux use `export` para as mesmas variáveis. Os opt-ins habilitam testes HTTP/persistência no Surefire. Use banco de QA dedicado para evitar misturar dados de demonstração e testes. Em R21, 536 Surefire e 7 Failsafe foram aprovados com os opt-ins. O ensaio sem opt-ins aprovou 493 e ignorou 32. Consulte [log final](../docs/qa/r2-final/logs/backend-final-2.log), [gate por serviço](../docs/qa/r2-final/logs/backend-class-gate.log), [CSV JaCoCo](../docs/qa/r2-final/jacoco.csv) e [histórico de QA](../docs/qa/README.md). O [registro RF12–RF15](README_RF12_RF15.md) preserva o contexto da Sprint 3.
