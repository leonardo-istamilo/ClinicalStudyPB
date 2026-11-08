# Backend — ClinicalStudyPB

API REST do ClinicalStudyPB, construída com Java 21 e Spring Boot. A configuração Maven
e as dependências estão em [`pom.xml`](pom.xml).

> **Escopo deste documento:** este README foi criado na Task 3607 e atualizado nas
> Tasks 3615, 3635, 3636 e 3637. Registra somente os testes/documentação dessas tasks e o
> modelo, o aceite simulado de consentimento e o fluxo transacional de inclusão de
> participante (RF10/RF11); não descreve as funcionalidades anteriores fora desse escopo.

## Testes

Execute os comandos a partir da pasta `backend`:

```powershell
# Testes unitários do serviço de transição de estados (RF07)
mvn "-Dtest=StudyStatusServiceTest" test

# Inclusão transacional e aceite de consentimento (RF10/RF11)
mvn "-Dtest=IncludedParticipantServiceTest,CandidateConsentServiceTest,ParticipantInclusionApiTest" test

# Suíte completa e verificação de cobertura
mvn verify
```

O JaCoCo aplica um limite mínimo de 80% de cobertura de linhas ao bundle durante `verify`.
Os relatórios são gerados em `target/site/jacoco/` e `target/surefire-reports/`.

`StudyStatusServiceTest` verifica as transições válidas
(`PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO`), transições inválidas,
tentativas de alteração após o estado final e estudo inexistente. Os casos inválidos
devem retornar conflito sem persistir a alteração.

Na validação da Task 3637, a suíte completa passou com 203 testes e o gate JaCoCo
atendido. Os nove testes de `ParticipantInclusionApiTest` verificam sucesso,
permissões e respostas 409/422 com mensagens específicas.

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
`V11__create_candidate_consents.sql`, que persiste o aceite simulado e seu timestamp
em `accepted_at`, com no máximo um aceite por candidato.

Para recuperar o aceite depois de recarregar a aplicação, use
`GET /api/studies/{studyId}/candidates/{candidateId}/consent`, liberado para
`COORDENADOR` e `PESQUISADOR`. Retorna 200 com o mesmo corpo do registro; candidato
inexistente no estudo ou sem consentimento registrado retorna 404.

O coordenador registra o aceite simulado com
`POST /api/studies/{studyId}/candidates/{candidateId}/consent`. A inclusão é feita
por `POST /api/studies/{studyId}/candidates/{candidateId}/inclusion`. Em uma única
transação, o serviço bloqueia o estudo, confirma que o candidato pertence a ele,
rejeita duplicidade, consulta a avaliação mais recente, exige resultado `ELEGIVEL`
e consentimento aceito, verifica o limite de vagas e persiste o participante. O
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
não web de `mvn spring-boot:run` validou as 11 migrations, aplicou V11 e iniciou a
aplicação com `ddl-auto=validate`. A aplicação encerrou normalmente após confirmar o
contexto Spring e o mapeamento JPA.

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
