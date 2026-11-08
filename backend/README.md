# Backend — ClinicalStudyPB

API REST do ClinicalStudyPB, construída com Java 21 e Spring Boot. A configuração Maven
e as dependências estão em [`pom.xml`](pom.xml).

> **Escopo deste documento:** este README foi criado na Task 3607 e atualizado na
> Task 3615. Registra somente os testes e a documentação adicionados nessas tasks
> (transições de estado RF07 e cadastro de candidatos RF08); não descreve as
> funcionalidades do backend implementadas antes delas.

## Testes

Execute os comandos a partir da pasta `backend`:

```powershell
# Testes unitários do serviço de transição de estados (RF07)
mvn "-Dtest=StudyStatusServiceTest" test

# Suíte completa e verificação de cobertura
mvn verify
```

O JaCoCo aplica um limite mínimo de 80% de cobertura de linhas ao bundle durante `verify`.
Os relatórios são gerados em `target/site/jacoco/` e `target/surefire-reports/`.

`StudyStatusServiceTest` verifica as transições válidas
(`PLANEJAMENTO → RECRUTAMENTO → EXECUCAO → ENCERRADO`), transições inválidas,
tentativas de alteração após o estado final e estudo inexistente. Os casos inválidos
devem retornar conflito sem persistir a alteração.

Para os testes unitários do cadastro de candidatos (RF08) e os testes de permissão da API:

```powershell
mvn "-Dtest=CandidateServiceTest,CandidateApiTest" test
```

`CandidateServiceTest` cobre cadastro válido, estudo inexistente e identificador
duplicado no mesmo estudo. `CandidateApiTest` verifica as permissões de cadastro e
consulta por perfil. Na validação da Task 3615, os 18 testes dessas classes passaram;
a suíte completa passou com 182 testes e o gate JaCoCo atendido.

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
