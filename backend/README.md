# Backend — ClinicalStudyPB

API REST do ClinicalStudyPB, construída com Java 21, Spring Boot 3.3.5 e PostgreSQL 16.
O backend implementa autenticação, autorização por perfil e operações de gestão de
estudos, critérios, candidatos, elegibilidade, consentimento simulado, inclusão,
agendamento e acompanhamento de visitas (RF12–RF16), retirada e consultas do
participante (API RF17/RF18). O projeto é acadêmico/demonstrativo: use somente dados
fictícios; não armazene dados clínicos ou pessoais reais.

## Estado consolidado — Release 2 / Sprint 4

RF17/RF18: `GET /api/me/studies` e `GET /api/me/visits`. RF21: `GET /api/studies/{studyId}/indicators`; RF22: `GET /api/studies/{studyId}/reports/recruitment-follow-up`. RF20 permite novo pedido após rejeição, preservando histórico; V22 corrige pedidos pendentes de participantes já retirados e impede dois pedidos pendentes. Consulte Swagger para contratos completos. A rodada R21 registra 543 testes e cobertura geral de 96,33%, serviços 95,09%.

Fonte: [QA R21 de 10/12/2026](../docs/qa/r2-final/README.md). As seções anteriores à rodada R21 mantêm valor histórico; o aceite final depende da CI do commit definitivo.

## Sumário

- [Escopo atual — Release 1 e Sprint 3](#escopo-atual--release-1-e-sprint-3)
- [Arquitetura e tecnologias](#arquitetura-e-tecnologias)
- [Configuração e execução local](#configuração-e-execução-local)
- [Autenticação e perfis](#autenticação-e-perfis)
- [Referência da API](#referência-da-api)
- [Regras de negócio e respostas HTTP](#regras-de-negócio-e-respostas-http)
- [Persistência e migrations](#persistência-e-migrations)
- [Testes e cobertura](#testes-e-cobertura)
- [Limites conhecidos da entrega](#limites-conhecidos-da-entrega)

## Escopo atual — Release 1 e Sprint 3

**Atualização documental de 23/11/2026:** este README descreve os componentes backend
presentes após a Sprint 3. **Os endpoints de RF17 e RF18 estão prontos, mas o app
mobile permanece com autenticação/dados simulados**, com integração pendente na Sprint 4.
A autorização profissional depende do vínculo com a equipe do estudo (migration V19).
O estado do backend não comprova, sozinho, conclusão do cliente mobile nem publicação
da tag da Release 2.

| Requisito | Situação no backend |
|---|---|
| RF01 — Gerenciar usuários e perfis | Implementado: operações administrativas e desativação lógica |
| RF02 — Autenticar usuários | Implementado: login JWT e consulta do usuário autenticado; não há endpoint de logout |
| RF03 — Controlar acesso por perfil | Implementado na API com autenticação stateless e autorização por método |
| RF04 — Cadastrar e consultar estudos | Implementado: criação, consulta paginada, busca, alteração e transição de estado |
| RF05 — Definir critérios | Implementado: criação, consulta e alteração de critérios de inclusão/exclusão |
| RF06 — Definir visitas e atividades previstas | Implementado: CRUD parcial (criar, consultar e alterar) do cronograma do protocolo |
| RF07 — Gerenciar estado do estudo | Implementado: transições sequenciais até o estado encerrado |
| RF08 — Cadastrar candidatos | Implementado: criação e consulta de candidatos fictícios |
| RF09 — Avaliar elegibilidade | Implementado: registrar e consultar avaliações e histórico |
| RF10 — Registrar consentimento simulado | Implementado: registrar e consultar decisão fictícia |
| RF11 — Incluir candidato elegível | Implementado: inclusão transacional, limite de vagas e consulta dos incluídos |
| RF12–RF15 | Implementado: agendamento, situação das visitas, resultados e histórico do participante (ver `README_RF12_RF15.md`) |
| RF16 — Retirada de participante | Implementado: retirada única, cancelamento das visitas pendentes e restrições posteriores |
| RF17 — Vínculo e Meus Estudos | Implementado: vínculo usuário PARTICIPANTE ↔ participante incluído e consulta `GET /api/me/studies` |
| RF18 — Próximas visitas e histórico | Implementado: `GET /api/me/visits` para o participante autenticado |

O cronograma do RF06 representa visitas previstas no protocolo; não representa datas
ou agendamentos individuais de participantes.

## Arquitetura e tecnologias

- **API:** Spring MVC, Spring Security, Spring Data JPA e Jakarta Validation.
- **Autenticação:** JWT Bearer, sessão stateless e hash de senha BCrypt.
- **Banco:** PostgreSQL; Flyway aplica as migrations no startup.
- **ORM:** Hibernate com `ddl-auto: validate`; o Hibernate valida o schema e não o cria.
- **Documentação:** Springdoc OpenAPI / Swagger UI.
- **Testes:** JUnit 5, Mockito, AssertJ, Spring MVC Test e JaCoCo.

Os pacotes seguem os domínios funcionais (`auth`, `user`, `study`, `criteria`,
`candidate`, `visit`, `security`, `exception` e `config`), com controllers, services,
repositories, entidades e DTOs. Os testes MVC exercitam controllers e segurança real,
mas usam serviços/repositórios mockados; não substituem testes de integração contra
banco.

## Configuração e execução local

### Pré-requisitos

- JDK 21 e Maven compatível instalados e disponíveis no `PATH`.
- Docker Desktop com Docker Compose, para iniciar o PostgreSQL pelo repositório.

### Banco de dados

Na raiz do repositório:

```powershell
docker compose up -d db
```

O serviço `db` usa PostgreSQL 16, expõe a porta `5433` no host e persiste os dados no
volume Docker `pgdata`. O `docker-compose.yml` define os padrões locais abaixo; ajuste
as variáveis se a configuração local for diferente:

| Variável | Padrão local | Uso |
|---|---|---|
| `POSTGRES_DB` | `clinicalstudypb` | Banco inicial do container |
| `POSTGRES_USER` | `clinical` | Usuário inicial do container |
| `POSTGRES_PASSWORD` | `clinical` | Senha inicial do container |

### Backend

Execute a partir da pasta `backend`:

```powershell
mvn spring-boot:run
```

Flyway valida e executa as migrations pendentes, e o Hibernate valida o mapeamento
contra o schema. A API fica em `http://localhost:8080`; Swagger UI:
`http://localhost:8080/swagger-ui.html`; OpenAPI JSON:
`http://localhost:8080/v3/api-docs`.

### Propriedades configuráveis

As propriedades são definidas em `src/main/resources/application.yml`; os valores
podem ser sobrescritos pelas variáveis de ambiente:

| Variável | Padrão de desenvolvimento | Descrição |
|---|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5433/clinicalstudypb` | JDBC do PostgreSQL |
| `DB_USER` | `clinical` | Usuário do banco |
| `DB_PASSWORD` | `clinical` | Senha do banco |
| `JWT_SECRET` | Valor de demonstração presente no YAML | Segredo usado para assinar tokens; configure um segredo privado apropriado fora de desenvolvimento |
| `JWT_EXPIRATION_MINUTES` | `120` | Validade do JWT em minutos |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:3000,http://localhost:8081` | Origens aceitas pelo CORS |
| `SEED_ENABLED` | `true` | Habilita a criação de contas demonstrativas |
| `SEED_PASSWORD` | `Senha@123` | Senha inicial comum das contas demonstrativas |

**Atenção:** os segredos e senhas padrão são apenas para desenvolvimento local. Não
os reutilize em ambientes compartilhados ou de produção.

Com `SEED_ENABLED` ativo, a aplicação cria, se ainda não existirem, usuários fictícios
para os quatro perfis. A senha inicial é controlada por `SEED_PASSWORD`.

| Perfil | E-mail demonstrativo |
|---|---|
| `ADMIN` | `admin@clinicalstudypb.local` |
| `PESQUISADOR` | `pesquisador@clinicalstudypb.local` |
| `COORDENADOR` | `coordenador@clinicalstudypb.local` |
| `PARTICIPANTE` | `participante@clinicalstudypb.local` |

## Autenticação e perfis

`POST /api/auth/login` é público e retorna um token JWT. Para chamar endpoints
protegidos, envie `Authorization: Bearer <token>`. `GET /api/auth/me` retorna o usuário
associado ao token. Swagger/OpenAPI e requisições CORS `OPTIONS` também são públicos;
as demais rotas exigem autenticação.

As permissões abaixo são aplicadas no backend. `ADMIN` não recebe acesso automático
aos dados dos estudos: cada rota declara explicitamente os perfis autorizados.

| Perfil | Acesso implementado |
|---|---|
| `ADMIN` | Gerenciamento de usuários; criação, consulta e alteração de estudos |
| `PESQUISADOR` | Consultar estudos; criar/alterar estudos; gerenciar critérios e visitas previstas; consultar candidatos, avaliações, consentimentos e inclusões; alterar status do estudo |
| `COORDENADOR` | Consultar estudos; alterar status; consultar critérios; cadastrar e consultar candidatos; registrar avaliações e consentimentos; incluir candidatos; consultar inclusões e visitas previstas |
| `PARTICIPANTE` | Acessa apenas `GET /api/me/studies` e `GET /api/me/visits`, sempre restritos ao próprio usuário (identificado pelo JWT) |

## Referência da API

Todas as rotas abaixo são relativas à raiz `http://localhost:8080`. Corpos e respostas
usam JSON; endpoints de escrita com `@Valid` rejeitam campos inválidos. Os contratos
completos estão no Swagger.

### Autenticação e usuários

| Método e rota | Perfis | Resultado |
|---|---|---|
| `POST /api/auth/login` | Público | Autentica e retorna JWT |
| `GET /api/auth/me` | Autenticado | Consulta o usuário do token |
| `POST /api/users` | `ADMIN` | Cadastra usuário (`201`) |
| `GET /api/users` | `ADMIN` | Lista usuários paginados |
| `GET /api/users/{id}` | `ADMIN` | Busca usuário |
| `PUT /api/users/{id}` | `ADMIN` | Atualiza nome, perfil, situação e, opcionalmente, senha |
| `DELETE /api/users/{id}` | `ADMIN` | Desativa usuário (exclusão lógica, `204`) |

O e-mail de usuário é validado e não é alterado pela operação de atualização. Senhas
são armazenadas com BCrypt.

### Estudos e critérios

| Método e rota | Perfis | Resultado |
|---|---|---|
| `POST /api/studies` | `ADMIN`, `PESQUISADOR` | Cadastra estudo (`201`) |
| `GET /api/studies` | `ADMIN`, `PESQUISADOR`, `COORDENADOR` | Lista estudos paginados |
| `GET /api/studies/{id}` | `ADMIN`, `PESQUISADOR`, `COORDENADOR` | Consulta estudo |
| `PUT /api/studies/{id}` | `ADMIN`, `PESQUISADOR` | Altera dados do estudo |
| `PATCH /api/studies/{id}/status` | `PESQUISADOR`, `COORDENADOR` | Avança o estado do estudo |
| `POST /api/studies/{studyId}/criteria` | `PESQUISADOR` | Cadastra critério (`201`) |
| `GET /api/studies/{studyId}/criteria` | `PESQUISADOR`, `COORDENADOR` | Lista critérios; permite filtro `type` |
| `PUT /api/studies/{studyId}/criteria/{criterionId}` | `PESQUISADOR` | Altera critério |

Estudo requer título, objetivo, responsável, datas e limite positivo de participantes.
O responsável precisa ser um pesquisador ativo e a data final não pode anteceder a
inicial. Critérios são do tipo `INCLUSAO` ou `EXCLUSAO`, com descrição e ordem.

### Candidatos e elegibilidade

| Método e rota | Perfis | Resultado |
|---|---|---|
| `POST /api/studies/{studyId}/candidates` | `COORDENADOR` | Cadastra candidato fictício (`201`) |
| `GET /api/studies/{studyId}/candidates` | `PESQUISADOR`, `COORDENADOR` | Lista candidatos |
| `GET /api/studies/{studyId}/candidates/{candidateId}` | `PESQUISADOR`, `COORDENADOR` | Consulta candidato |
| `POST /api/studies/{studyId}/candidates/{candidateId}/evaluations` | `COORDENADOR` | Registra avaliação (`201`) |
| `GET /api/studies/{studyId}/candidates/{candidateId}/evaluations` | `PESQUISADOR`, `COORDENADOR` | Lista histórico de avaliações |
| `GET /api/studies/{studyId}/candidates/{candidateId}/evaluations/{evaluationId}` | `PESQUISADOR`, `COORDENADOR` | Consulta avaliação |

O identificador do candidato deve ter entre 3 e 30 caracteres alfanuméricos, ponto,
hífen ou sublinhado; ele é normalizado para maiúsculas e não pode se repetir no estudo.
Nome e identificador devem ser fictícios. Candidato é criado com status `CADASTRADO`.

Uma avaliação precisa responder exatamente uma vez a cada critério do estudo. O
resultado é calculado como `ELEGIVEL`, `INELEGIVEL` ou `PENDENTE`, de acordo com as
respostas e tipos de critério. Novas avaliações são acrescentadas ao histórico; a
inclusão considera a mais recente.

### Consentimento e inclusão

| Método e rota | Perfis | Resultado |
|---|---|---|
| `POST /api/studies/{studyId}/candidates/{candidateId}/consent` | `COORDENADOR` | Registra decisão simulada (`201`) |
| `GET /api/studies/{studyId}/candidates/{candidateId}/consent` | `PESQUISADOR`, `COORDENADOR` | Consulta consentimento |
| `POST /api/studies/{studyId}/candidates/{candidateId}/inclusion` | `COORDENADOR` | Inclui candidato elegível (`201`) |
| `GET /api/studies/{studyId}/included-participants` | `PESQUISADOR`, `COORDENADOR` | Lista incluídos em ordem cronológica |

O corpo opcional de consentimento aceita `decision` (`ACEITO` ou `RECUSADO`) e
`note` fictícia de até 500 caracteres. Se omitido, registra `ACEITO` para manter
compatibilidade com o cliente web. O coordenador autenticado é associado ao registro.
Só se registra consentimento para candidato `CADASTRADO` em estudo `RECRUTAMENTO`, e
há um único registro de consentimento por candidato.

A inclusão é transacional e exige candidato vinculado ao estudo, avaliação mais
recente `ELEGIVEL`, consentimento `ACEITO`, ausência de inclusão prévia e vaga
disponível. O bloqueio pessimista do estudo serializa inclusões concorrentes do mesmo
estudo; uma constraint única no banco também protege contra duplicidade.

### Retirada, vínculo de usuário e área do participante (RF16–RF18)

| Método e rota | Perfis | Resultado |
|---|---|---|
| `POST /api/studies/{studyId}/included-participants/{participantId}/withdrawal` | `COORDENADOR` | Registra a retirada (`201`); corpo opcional `{"reason": "..."}` (até 500 caracteres) |
| `GET /api/studies/{studyId}/included-participants/{participantId}/withdrawal` | `PESQUISADOR`, `COORDENADOR` | Consulta a retirada (`404` se o participante não foi retirado) |
| `PUT /api/studies/{studyId}/included-participants/{participantId}/user` | `COORDENADOR` | Vincula um usuário `PARTICIPANTE` ao participante incluído; corpo `{"userId": "..."}` |
| `GET /api/me/studies` | `PARTICIPANTE` | Estudos do usuário autenticado (lista vazia se não houver vínculo) |
| `GET /api/me/visits?studyId=` | `PARTICIPANTE` | `{ upcoming, history }` do usuário autenticado; `studyId` é opcional |

**Retirada (RF16).** A data/hora é definida pelo servidor e o coordenador autenticado fica
registrado como responsável. A retirada é única (`409` na repetição) e definitiva. Ao registrá-la,
as visitas ainda `AGENDADA` do participante passam a `CANCELADA`, com registro em
`visit_status_history`. Depois disso: não é possível agendar nem reagendar visitas para o
participante (`422`) nem vinculá-lo a um usuário (`422`). Visitas já realizadas/ausentes/canceladas
e seus resultados permanecem como histórico. O participante é bloqueado (lock pessimista) durante
retirada, vínculo e agendamento, evitando agendar uma visita enquanto a retirada é gravada.

**Vínculo (RF17).** Só aceita usuário existente (`404`), ativo e com perfil `PARTICIPANTE` (`422`).
Um participante tem no máximo um usuário e um usuário só pode estar vinculado uma vez por estudo
(`409`); a unicidade também é garantida no banco. Repetir o mesmo vínculo é idempotente. O mesmo
usuário pode participar de estudos diferentes.

**Meus Estudos e visitas (RF17/RF18).** Os endpoints não recebem identificador de usuário: o
participante é sempre o do token JWT, o que impede ler dados de terceiros (um `userId` enviado como
parâmetro é ignorado). `upcoming` traz as visitas `AGENDADA` com data/hora ainda por vir, da mais
próxima para a mais distante. `history` traz as demais (`REALIZADA`, `AUSENTE`, `CANCELADA` e
agendamentos vencidos ainda sem situação registrada), da mais recente para a mais antiga. Estudos dos
quais o participante foi retirado continuam listados com `withdrawn=true`.

### Visitas previstas e atividades

Visitas e atividades são o cronograma do protocolo, não agendamentos individuais.
Pesquisador cria/altera e pesquisador/coordenador consultam.

| Método e rota | Perfis | Resultado |
|---|---|---|
| `POST /api/studies/{studyId}/visits` | `PESQUISADOR` | Cria visita prevista (`201`) |
| `GET /api/studies/{studyId}/visits` | `PESQUISADOR`, `COORDENADOR` | Lista visitas e atividades |
| `PUT /api/studies/{studyId}/visits/{visitId}` | `PESQUISADOR` | Altera visita prevista |
| `POST /api/studies/{studyId}/visits/{visitId}/activities` | `PESQUISADOR` | Cria atividade prevista (`201`) |
| `GET /api/studies/{studyId}/visits/{visitId}/activities` | `PESQUISADOR`, `COORDENADOR` | Lista atividades da visita |
| `PUT /api/studies/{studyId}/visits/{visitId}/activities/{activityId}` | `PESQUISADOR` | Altera atividade prevista |

Nome é obrigatório. A ordem é única por estudo para visitas e por visita para
atividades; se omitida durante a criação, é atribuída ao final. Visitas também guardam
dia relativo e janelas antes/depois; atividades podem ter descrição. Ordenações são
retornadas em ordem crescente.

## Regras de negócio e respostas HTTP

| HTTP | Uso na API |
|---|---|
| `200` | Consulta ou alteração concluída |
| `201` | Recurso criado |
| `204` | Usuário desativado sem corpo |
| `400` | Validação de campo, parâmetro ou corpo inválido |
| `401` | Token ausente/inválido ou credenciais de login inválidas |
| `403` | Perfil autenticado sem permissão |
| `404` | Estudo, candidato, usuário ou recurso relacionado não encontrado |
| `409` | Duplicidade, violação de integridade ou transição de estado inválida |
| `422` | Regra de negócio não atendida, como elegibilidade, consentimento ou capacidade |
| `405` | Método HTTP não suportado |
| `500` | Falha inesperada; registrada no log do servidor |

Erros seguem o formato `ApiError`, com data/hora, status, título, mensagem, caminho e,
quando aplicável, detalhes por campo.

O estudo avança somente neste ciclo:

`PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO`

Saltos, retornos, repetição do estado ou mudança após `ENCERRADO` retornam `409`.

## Persistência e migrations

Flyway mantém o schema PostgreSQL versionado em `src/main/resources/db/migration`.
As migrations atuais são **V1–V19**. As tabelas de agendamento, resultados e histórico de situação vêm de V14–V16 (também descritas em `README_RF12_RF15.md`):

| Versão | Conteúdo |
|---|---|
| V1 | Usuários e perfis |
| V2 | Estudos |
| V3 | Critérios de estudo |
| V4 | Candidatos |
| V5 | Índice de candidatos por estudo |
| V6 | Avaliações de elegibilidade e respostas |
| V7 | Resultado da avaliação |
| V8 | Respostas pendentes |
| V9 | Visitas previstas e atividades do protocolo |
| V10 | Vínculo de participantes incluídos |
| V11 | Consentimentos |
| V12 | Decisão, usuário registrador e observação do consentimento |
| V13 | Descrição da visita prevista |
| V14 | `scheduled_visits`: agendamento individual RF12 |
| V15 | `visit_evaluation_results`: resultados fictícios RF14 |
| V16 | `visit_status_history`: auditoria de transições RF13 |
| V17 | `included_participants.user_id`: vínculo opcional com o usuário PARTICIPANTE (único por estudo) |
| V18 | Retirada em `included_participants`: `withdrawn_at`, `withdrawal_reason`, `withdrawn_by_id` |
| **V19** | `study_team`: vínculo profissional/estudo e reforço do isolamento de dados |

O schema utiliza constraints para relações, faixas e unicidade, incluindo identificador
de candidato por estudo, ordem de visita por estudo, ordem de atividade por visita e
vínculo único (estudo, candidato) de participante incluído.

## Testes e cobertura

Na rodada final documentada da Sprint 3, [QA #3871](../docs/qa/pbi27-task3871-regressao/README.md)
registrou **500 testes backend aprovados e sem ignorados**, mais **5 integrações
Failsafe** com PostgreSQL, e gate JaCoCo aprovado. Os comandos históricos abaixo
continuam válidos como exemplos, mas o QA completo de RF12–RF16 deve habilitar as
variáveis opt-in e usar o banco dedicado `docker-compose.qa.yml` (ver relatório).

Execute da raiz do repositório:

```powershell
# Verifica compilação e configuração Maven
mvn -f backend\pom.xml -DskipTests validate

# Testes de visitas previstas (use JAVA_TOOL_OPTIONS como abaixo em máquinas com pouca RAM)
mvn -f backend\pom.xml "-Dtest=PlannedVisitApiTest,PlannedVisitServiceTest" test

# Suíte completa, relatório JaCoCo e gate de cobertura
mvn -f backend\pom.xml "-DforkCount=1" verify
```

Em máquinas com memória limitada, pode-se limitar heap e processadores antes de rodar
os testes no PowerShell:

```powershell
$env:JAVA_TOOL_OPTIONS = "-Xms64m -Xmx512m -XX:ActiveProcessorCount=2"
mvn -f backend\pom.xml "-DforkCount=1" verify
Remove-Item Env:\JAVA_TOOL_OPTIONS
```

O JaCoCo gera relatórios em `backend/target/site/jacoco/` e o Surefire gera relatórios
de teste em `backend/target/surefire-reports/`. `verify` aplica a meta mínima de 80%
de cobertura de linhas ao bundle, excluindo somente a classe de entrada
`ClinicalStudyPbApplication`.

Os testes incluem serviços e APIs de autenticação, usuários, estudos, critérios,
candidatos, elegibilidade, consentimento, inclusão, visitas/atividades, segurança e
semeadura. Os testes de API usam `@WebMvcTest` com autorização real e dependências de
serviço simuladas; a persistência real pode ser validada iniciando a aplicação com o
PostgreSQL disponível e confirmando as mensagens do Flyway e do Hibernate.

## Limites conhecidos da entrega

- O RF22 disponibiliza `GET /api/studies/{studyId}/reports/recruitment-follow-up`, com consolidação de candidatos, resultado de elegibilidade mais recente, consentimentos aceitos, inclusões, retiradas e situação das visitas por protocolo. O RF21 possui endpoint de indicadores e foi exercitado no navegador no QA R21; RF22 usa os dados persistidos.
- O RF20 disponibiliza `POST /api/participant/studies/{studyId}/withdrawal-requests` e `GET /api/participant/studies/{studyId}/withdrawal-requests/me`, além de `GET /api/studies/{studyId}/withdrawal-requests` e `PATCH /api/studies/{studyId}/withdrawal-requests/{requestId}/process` para a equipe. Após rejeição, um novo pedido pode ser registrado, preservando o histórico; apenas um pedido pendente é permitido por vínculo; a aprovação reaproveita a retirada RF16 e o cancelamento das visitas pendentes.
- Visitas/atividades do RF06 são exclusivamente planejamento de protocolo; não criam
  agendamentos de participantes.
- O participante pode solicitar a retirada voluntária (RF20); a efetivação continua restrita ao coordenador por meio do serviço RF16.
- O vínculo de usuário é feito pelo coordenador após a inclusão; participantes já incluídos antes
  da migration V17 ficam sem usuário até serem vinculados.
- Não há endpoints de atualização de candidato, exclusão de critérios, visitas ou
  atividades, nem endpoint de logout.
- Autorização é por perfil; a validação de vínculo individual do usuário com cada
  estudo não está implementada de forma geral nas rotas descritas.
- Os testes MVC não cobrem integração ponta a ponta com PostgreSQL. O Swagger e as
  respostas documentadas descrevem a API, mas não substituem testes de implantação e
  evidências de uso.

## QA de concorrência (task 3640)

O perfil `postgres-it` executa testes de integração HTTP com PostgreSQL real. Na raiz, inicie `docker compose -f docker-compose.qa.yml up -d --wait`; em `backend`, execute `mvn -B -Ppostgres-it verify`. Ao terminar, na raiz execute `docker compose -f docker-compose.qa.yml down`.

O banco dedicado usa porta 55432, banco `clinicalstudypb_qa` e credenciais fictícias `qa`/`qa`. Para outro banco exclusivo de teste, configure `QA_DB_URL`, `QA_DB_USER` e `QA_DB_PASSWORD`. O perfil falha se o banco estiver indisponível. O comando `mvn verify` sem esse perfil não executa as classes `*IT`.

Resultados, cenários de disputa pela última vaga e prova de regressão estão no [registro QA](../docs/qa/sprint2-pendencias-2026-11-12/README.md).