# Backend — ClinicalStudyPB

API REST do ClinicalStudyPB, construída com Java 21 e Spring Boot. A configuração Maven
e as dependências estão em [`pom.xml`](pom.xml).

> **Escopo deste documento:** este README foi criado na Task 3607 e registra somente
> o que foi implementado nessa task: testes unitários das transições de estado do
> estudo (RF07). Ele não documenta nem considera as funcionalidades implementadas
> anteriormente no backend (por enquanto).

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
