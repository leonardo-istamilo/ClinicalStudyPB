# Backend — ClinicalStudyPB

API REST do ClinicalStudyPB, construída com Java 21 e Spring Boot. A configuração Maven
e as dependências estão em [`pom.xml`](pom.xml).

> **Escopo deste documento:** este README foi criado na Task 3607 e atualizado nas
> Tasks 3598, 3615, 3628, 3635, 3636 e 3637. Registra os testes/documentação dessas tasks,
> o cronograma de visitas previstas (RF06), o consentimento simulado e a inclusão de
> participantes (RF10/RF11).

## Testes

Execute os comandos a partir da pasta `backend`:

```powershell
# Testes unitários do serviço de transição de estados (RF07)
mvn "-Dtest=StudyStatusServiceTest" test

# API de visitas previstas e atividades (RF06)
mvn "-DforkCount=0" "-Dtest=PlannedVisitApiTest" test

# Testes unitários do serviço de visitas previstas (Task 3601)
mvn "-DforkCount=0" "-Dtest=PlannedVisitServiceTest" test

# Inclusão transacional e aceite de consentimento (RF10/RF11)
mvn "-Dtest=IncludedParticipantServiceTest,CandidateConsentServiceTest,ParticipantInclusionApiTest" test

# API de registro e consulta de consentimento (RF10)
mvn "-Dtest=CandidateConsentServiceTest,CandidateConsentGetApiTest" test

# Cobertura da Task 3631: duplicidade, candidato ausente e estados inválidos
mvn "-Dtest=CandidateConsentServiceTest" test

# Suíte completa e verificação de cobertura
mvn verify
```

O JaCoCo aplica um limite mínimo de 80% de cobertura de linhas ao bundle durante `verify`.
Os relatórios são gerados em `target/site/jacoco/` e `target/surefire-reports/`.

`StudyStatusServiceTest` verifica as transições válidas
(`PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO`), transições inválidas,
tentativas de alteração após o estado final e estudo inexistente. Os casos inválidos
devem retornar conflito sem persistir a alteração.

Na validação da Task 3628, a suíte completa passou com 227 testes e o gate JaCoCo
atendido. Os testes de consentimento verificam registro e consulta autorizados,
decisão e observação persistidas, candidato/consentimento ausente e bloqueio de
inclusão quando a decisão não é `ACEITO`. Na Task 3631, o consentimento só é
registrado para candidato `CADASTRADO` em estudo `RECRUTAMENTO`; duplicidade,
candidato ausente e estados incompatíveis são cobertos nos testes de serviço/API.
A suíte completa passou com 230 testes e o gate JaCoCo atendido.

Para os testes unitários do cadastro de candidatos (RF08) e os testes de permissão da API:

```powershell
mvn "-Dtest=CandidateServiceTest,CandidateApiTest" test
```

`CandidateServiceTest` cobre cadastro válido, estudo inexistente e identificador
duplicado no mesmo estudo. `CandidateApiTest` verifica as permissões de cadastro e
consulta por perfil. Na validação da Task 3615, os 18 testes dessas classes passaram;
a suíte completa passou com 183 testes e o gate JaCoCo atendido na validação da Task 3635.

## Consentimento e inclusão de participante (RF10/RF11)

A Task 3635 adiciona a entidade `IncludedParticipant` e a migration
`V10__create_included_participants.sql`. O registro referencia estudo e candidato,
guarda `included_at` e impede mais de um vínculo para o mesmo par
`(study_id, candidate_id)`. A Task 3636 adiciona `CandidateConsent` e a migration
`V11__create_candidate_consents.sql`; a migration V12 acrescenta decisão simulada,
usuário que registrou e observação fictícia, sem dados clínicos reais.

Para recuperar o aceite depois de recarregar a aplicação, use
`GET /api/studies/{studyId}/candidates/{candidateId}/consent`, liberado para
`COORDENADOR` e `PESQUISADOR`. Retorna 200 com decisão, data/hora, usuário registrador
e observação; candidato inexistente no estudo ou sem consentimento registrado retorna
404.

Na Task 3628, o coordenador registra a decisão simulada com
`POST /api/studies/{studyId}/candidates/{candidateId}/consent`. O corpo opcional aceita
`decision` (`ACEITO` ou `RECUSADO`) e uma `note` fictícia de até 500 caracteres. Se o
corpo for omitido, a decisão padrão é `ACEITO`, mantendo compatibilidade com o cliente
web. O usuário autenticado é associado ao registro. Não informe dados clínicos reais.
O Swagger documenta o contrato, permissões e respostas 201, 400, 401, 403, 404 e 409.

A inclusão é feita
por `POST /api/studies/{studyId}/candidates/{candidateId}/inclusion`. Em uma única
transação, o serviço bloqueia o estudo, confirma que o candidato pertence a ele,
rejeita duplicidade, consulta a avaliação mais recente, exige resultado `ELEGIVEL`
e decisão `ACEITO` registrada, verifica o limite de vagas e persiste o participante. O
bloqueio pessimista da linha do estudo serializa inclusões concorrentes no mesmo
estudo; a constraint única do banco também protege contra duplicidade.

Estudo ou candidato inexistente retorna 404. Avaliação ausente/não elegível ou
consentimento ausente retorna 422; duplicidade ou limite de vagas atingido retorna
409. Os dois endpoints de escrita exigem o perfil `COORDENADOR`. A operação de
inclusão documenta no Swagger as respostas 201, 400, 401, 403, 404, 409 e 422,
incluindo o schema `ApiError` e a distinção entre conflito por duplicidade/limite e
regra de elegibilidade/consentimento. Os testes de API verificam os códigos HTTP e
mensagens específicas desses casos.

A listagem dos participantes incluídos de um estudo é feita por
`GET /api/studies/{studyId}/included-participants`, liberada para `COORDENADOR` e
`PESQUISADOR` e ordenada por `included_at`. Estudo inexistente retorna 404; estudo
sem inclusões retorna lista vazia. Serve para atualizar a tela depois de recarregar a
aplicação, mostrando a inclusão real.

**Validação de persistência (2026-11-08):** com PostgreSQL saudável, uma inicialização
não web de `mvn spring-boot:run` validou as migrations e iniciou a aplicação com
`ddl-auto=validate`. A aplicação encerrou normalmente após confirmar o contexto Spring
e o mapeamento JPA.

## Visitas previstas e atividades (RF06)

As visitas previstas são o cronograma do protocolo, não agendamentos de participantes.
O pesquisador pode criar e alterar visitas e atividades; pesquisador e coordenador podem
consultá-las. A API publica:

| Método | Endpoint | Acesso |
|---|---|---|
| `POST` | `/api/studies/{studyId}/visits` | PESQUISADOR |
| `GET` | `/api/studies/{studyId}/visits` | PESQUISADOR, COORDENADOR |
| `PUT` | `/api/studies/{studyId}/visits/{visitId}` | PESQUISADOR |
| `POST` | `/api/studies/{studyId}/visits/{visitId}/activities` | PESQUISADOR |
| `GET` | `/api/studies/{studyId}/visits/{visitId}/activities` | PESQUISADOR, COORDENADOR |
| `PUT` | `/api/studies/{studyId}/visits/{visitId}/activities/{activityId}` | PESQUISADOR |

O nome é obrigatório. A ordem da visita é única por estudo e a ordem da atividade é
única por visita; quando omitida na criação, a ordem é atribuída ao final. Conflitos
de ordem retornam 409, dados inválidos 400 e estudo/visita inexistente 404. A descrição
da visita é persistida pela migration `V13__add_description_to_planned_visits.sql`.
As respostas de visitas incluem as atividades em ordem; também há endpoint próprio para
consultá-las. Os contratos, permissões e respostas estão documentados no Swagger.
`PlannedVisitServiceTest` cobre criação válida, atribuição automática de ordem, estudo
inexistente e rejeição de ordem duplicada.

## Estados do estudo (RF07)

O estado só pode avançar pelo ciclo sequencial abaixo; não são permitidos saltos,
retornos ou repetição do estado atual:

| Estado atual | Próximo estado permitido |
|---|---|
| `PLANEJAMENTO` | `RECRUTAMENTO` |
| `RECRUTAMENTO` | `EXECUCAO` |
| `EXECUCAO` | `ENCERRADO` |
| `ENCERRADO` | Nenhum; é estado final |

O endpoint `PATCH /api/studies/{id}/status` aceita alteração por usuários
`PESQUISADOR` e `COORDENADOR`. Uma transição não permitida retorna HTTP 409; estudo
inexistente retorna HTTP 404. Os demais detalhes da API estão disponíveis no Swagger
quando a aplicação estiver em execução: `http://localhost:8080/swagger-ui.html`.

## Cadastro de candidatos (RF08)

Os testes documentados para esta task verificam cadastro vinculado a estudo existente,
rejeição de estudo inexistente e duplicidade de identificador dentro do mesmo estudo.
Na API, o coordenador pode cadastrar; coordenador e pesquisador podem consultar.
