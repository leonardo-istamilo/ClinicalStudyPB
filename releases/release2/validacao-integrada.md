# Validação integrada — Release 2 | Task #4208

**PBI #4186 · Sprint 4 · Antonio Lins.** A Task #4208 está Done no recorte de 10/12/2026. O registro técnico usa a R21 de 10/12/2026, branch `fix/release2-quality-devops`, base `5e6dcf3efc28b812bfca35b5a3ff8224c9f0a7b1` e alterações locais da rodada. A main `df52bae6b42b27e9742dbd874fc87e3554865bc4` inclui o PR #93, o QA pelo PR #94 e o registro desta Task pelo PR #95. [Backlog](README.md#backlog-da-sprint-4) · [Task #4208](https://dev.azure.com/engsw2/TEAM6/_workitems/edit/4208)

## Resultados e ambiente

A R21 utilizou Windows, Java 21, Node 26.13.0, npm 11.20.0, PostgreSQL 18 isolado em 55432, API 18080 e web 4173. Chromium/Playwright exercitou web com API real. Em Galaxy A54, Android 16, Expo Go 58.0.5 e redirecionamento ADB 8081/18080, foram usados somente dados e contas fictícias. A CI configura Node 24 e PostgreSQL 16. O desenvolvimento usa o Compose dev em 5433.

| Fluxo | Resultado técnico e fonte |
|---|---|
| Backend/PostgreSQL | 536 Surefire e 7 Failsafe aprovados. Upgrade V21 → V22, limite/concorrência RF11 e retirada concorrente exercitados. [JUnit Surefire](../../docs/qa/r2-final/surefire/) · [JUnit Failsafe](../../docs/qa/r2-final/failsafe/) |
| Web/API | 464 Vitest + 67 Node. 14 E2E web aprovados, zero falhas, um caso Android ignorado nessa execução e aprovado à parte. Painel RF21 com dados/vazio, comparação com RF22, 103 estudos paginados e escopo por vínculo. [JUnit web](../../docs/qa/r2-final/e2e-web.xml) |
| Mobile/API | 98 Jest, 4 cenários distintos Android físico e 24 verificações. Presença e relogin, reagendamento, troca de contas, rejeição/reenvio/efetivação de retirada. [Resumo Android](../../docs/qa/r2-final/android-summary.json) |
| Cobertura | 96,33% no bundle, 95,09% em serviços, 22 serviços acima de 80%. [JaCoCo CSV](../../docs/qa/r2-final/jacoco.csv) |
| CI | 5/5 no merge do PR #93 em `5e6dcf3`. Consulta por API/conector para `df52bae` retornou HTTP 404. O workflow do commit de documentação poderá ser conferido após commit e integração autorizados. [Snapshot #93](../../docs/qa/r2-final/ci-base.json) · [Run #93](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/48548391780) |

Os totais R21 correspondem às execuções registradas, sem somar retestes. A conferência adicional de 10/12 sobre `df52bae` verificou OpenAPI/vínculo RF17 e obteve seis capturas em API e PostgreSQL reais dos RF14/RF15/RF21/RF22. O roteiro, status HTTP e ambiente estão no [registro complementar](evidencias/revisao/README.md). O painel originalmente citado na R21 não está disponível no arquivo histórico. [Resultado do E2E R21](../../docs/qa/r2-final/logs/e2e-web-final.log)

## Impedimentos e solução aplicada

| Ocorrência | Tratamento comprovável |
|---|---|
| Vite test/build no Windows | `--configLoader runner` e reexecução dos comandos. |
| RF21 pendente na candidata anterior | Exercitado com navegador e API real em R21. |
| Interrupção de dump Android 137 | Tentativas limitadas à falha transitória. Reteste concluiu os quatro cenários. |
| Maven e build web concorrendo com E2E | Builds executados antes dos testes e configuração de QA refeita. |
| `PlannedVisitService` abaixo do limite individual | Testes adicionais elevaram a classe a 88,10%. Perfil `postgres-it` passou com gate individual. |
| Alertas de dependências | 11 alertas web e 33 mobile, sem críticos na rodada. |

[Relatório e ocorrências R21](../../docs/qa/r2-final/README.md) · [Log de gate](../../docs/qa/r2-final/logs/backend-class-gate.log) · [Manifesto](../../docs/qa/r2-final/manifest.json)

## Registro de aceite

A avaliação integrada se apoia nas execuções de QA e nas capturas complementares registradas acima. O parecer de encerramento e as condições de CI e aceite da equipe estão no [parecer técnico final da Release 2](README.md#parecer-técnico-final). Quando houver aceite, registre a decisão, o responsável, a data, o SHA aprovado e o run da CI correspondente.
