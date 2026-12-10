# Validação do ambiente integrado — Release 2

## 1. Identificação

| Campo | Informação |
|---|---|
| Projeto | ClinicalStudyPB |
| Sprint | 4 |
| Task | #4208 — Validar ambiente integrado e apoiar correção de impedimentos |
| PBI relacionado | #4186 — Integração completa e qualidade da Release 2 |
| Responsável | Antonio Lins |
| Rodada de QA de referência | 10/12/2026 |
| Branch da rodada | `fix/release2-quality-devops` |
| Commit base | `5e6dcf3efc28b812bfca35b5a3ff8224c9f0a7b1` |
| Situação | Evidências locais consolidadas; aceite do commit final pendente |

## 2. Objetivo

Consolidar a validação da comunicação entre backend, PostgreSQL, interface web e aplicativo mobile, acompanhar impedimentos de integração e verificar as correções antes do aceite da Release 2.

## 3. Ambiente de referência

A rodada de QA utilizou Java 21, Node 26.13.0, npm 11.20.0, PostgreSQL 18 isolado (`clinicalstudypb_qa`, porta 55432), API Spring Boot na porta 18080 e web na porta 4173. Os testes web utilizaram Chromium/Playwright com API e banco reais. O aplicativo foi exercitado em Samsung Galaxy A54, Android 16, Expo Go 58.0.5 e SDK 58, com redirecionamento ADB das portas 8081 e 18080. Foram utilizadas contas e massas fictícias. Não foi validado APK de produção assinado.

A CI utiliza Node 24 e PostgreSQL 16. O ambiente de desenvolvimento possui configuração distinta no [Docker Compose](../../docker-compose.yml), com PostgreSQL na porta 5433. Não confundir as configurações de desenvolvimento e QA.

## 4. Validação dos componentes e fluxos

Os resultados abaixo são provenientes do [relatório QA R21](../../docs/qa/r2-final/README.md), não de uma nova execução independente desta Task.

| Componente ou fluxo | Resultado registrado |
|---|---|
| Backend e PostgreSQL | Regressão e testes de persistência aprovados; upgrade V21 → V22 validado |
| Web e API | E2E com respostas reais, incluindo painel RF21 e relatório RF22 |
| Mobile e API | Quatro cenários distintos aprovados em Android físico |
| Autenticação e isolamento | Reautenticação e troca de contas A → B → A exercitadas; acesso sem vínculo negado no RF21 |
| RF19 | Confirmação e reagendamento com aprovação e rejeição exercitados |
| RF16/RF20 | Retirada, rejeição, reenvio, efetivação, concorrência e preservação do histórico exercitados |
| RF21/RF22 | Indicadores, comparação com relatório, paginação real e ocupação de vagas exercitados |
| RF11 | Concorrência pela última vaga, duplicidade e estudo lotado exercitados |

Para os demais requisitos e campanhas anteriores, consultar o [histórico de QA](../../docs/qa/README.md) e o [relatório de qualidade](relatorio-qualidade-release2.md).

## 5. Resultados consolidados

| Indicador | Resultado local registrado |
|---|---:|
| Backend Surefire | 536 aprovados |
| Backend Failsafe | 7 aprovados |
| Total backend | 543 aprovados |
| Web | 531 aprovados (464 Vitest + 67 Node) |
| Mobile Jest | 98 aprovados |
| E2E web | 14 aprovados, 0 falhas, 1 ignorado (exclusivo Android, aprovado separadamente) |
| Android físico | 4 cenários distintos aprovados; 24 verificações com capturas |
| Cobertura geral de linhas JaCoCo | 96,33% |
| Cobertura de linhas dos serviços | 95,09%; 22 serviços acima de 80% |
| Lint, tipos e build | Aprovados no escopo descrito no relatório R21 |
| CI do merge PR #93 | 5/5 jobs aprovados no commit base `5e6dcf3` |

As reexecuções focadas não são somadas como novos testes. A CI do PR #93 não comprova a aprovação das alterações locais posteriores.

## 6. Impedimentos e tratamento

| Ocorrência registrada | Tratamento e situação na rodada de QA | Evidência |
|---|---|---|
| Falha de test/build do Vite no Windows | Uso de `--configLoader runner`; comandos reexecutados com sucesso | [QA R21](../../docs/qa/r2-final/README.md) |
| RF21 anteriormente sem aceite da interface | Painel validado no navegador com API real; falta confirmar o commit final | [Captura](../../docs/qa/r2-final/web/painel-api-real.png) |
| Dump Android interrompido com código 137 | Reteste e tentativas limitadas para a falha transitória; quatro cenários aprovados ao final | [Log](../../docs/qa/r2-final/logs/android-withdrawal-isolation.log) |
| Empacotamento Maven concorrente com E2E e build web sobrescrevendo configuração QA | Execuções separadas e build QA refeito; cenários restantes reexecutados | [QA R21](../../docs/qa/r2-final/README.md) |
| Cobertura individual de PlannedVisitService abaixo de 80% | Testes adicionais e gate individual no perfil postgres-it; classe atingiu 88,10% | [Log](../../docs/qa/r2-final/logs/backend-class-gate.log) |
| Alertas de dependências | Correções limitadas aos lockfiles; permanecem 11 alertas web e 33 mobile, sem críticos segundo a rodada | [QA R21](../../docs/qa/r2-final/README.md) |
| CI das alterações posteriores ao PR #93 | Pendente de confirmação no commit integrado final | [Workflow](../../.github/workflows/ci.yml) |

Os responsáveis individuais pelas correções devem ser confirmados pelos PRs e registros do Azure DevOps. Não há atribuição individual presumida neste documento. Novos impedimentos devem ser registrados com ID, responsável, impacto, correção e evidência de reteste.

## 7. Reprodução e aceite final

Seguir as instruções de reprodução do [QA R21](../../docs/qa/r2-final/README.md#reprodução-e-fechamento), utilizando banco isolado, dados fictícios e as variáveis de ambiente descritas. Executar E2E somente após o empacotamento Maven e evitar builds concorrentes durante a validação.

- [ ] Confirmar a integração das alterações da rodada R21 à main.
- [ ] Registrar o SHA efetivamente validado.
- [ ] Conferir a CI desse SHA e os respectivos artefatos.
- [ ] Conferir login, permissões, comunicação web/mobile com API e persistência no ambiente integrado final.
- [ ] Conferir os fluxos RF19, RF20, RF21 e RF22 e registrar eventuais divergências.
- [ ] Confirmar responsáveis e situação dos impedimentos no Azure DevOps.
- [ ] Registrar pendências residuais e decisão da equipe sobre o aceite.
- [ ] Vincular este documento e as evidências à Task #4208.

| Registro final | Preenchimento após conferência |
|---|---|
| Data do aceite | Pendente |
| SHA final | Pendente |
| Link da CI final | Pendente |
| Responsáveis e IDs de impedimentos adicionais | A confirmar |
| Parecer do responsável | Pendente |

## 8. Evidências

- [Relatório QA R21](../../docs/qa/r2-final/README.md)
- [Resumo estruturado](../../docs/qa/r2-final/summary.json)
- [Cobertura JaCoCo](../../docs/qa/r2-final/jacoco.csv)
- [JUnit E2E web](../../docs/qa/r2-final/e2e-web.xml)
- [Resumo Android](../../docs/qa/r2-final/android-summary.json)
- [Manifesto de evidências](../../docs/qa/r2-final/manifest.json)
- [CI histórica do PR #93](https://github.com/leonardo-istamilo/ClinicalStudyPB/actions/runs/48548391780)
- [Task #4208](https://dev.azure.com/engsw2/TEAM6/_workitems/edit/4208)

## 9. Parecer de integração

As evidências locais de 10/12/2026 sustentam a aprovação técnica dos cenários exercitados, incluindo a integração web/mobile com API e PostgreSQL reais. O RF21, anteriormente pendente na interface, possui evidência posterior de validação no navegador. Permanecem riscos residuais de dependências documentados e a necessidade de confirmar a CI e o aceite da versão final integrada. A conclusão formal da Task depende dessa conferência; a publicação da Release 2 pertence à Task #4209.
