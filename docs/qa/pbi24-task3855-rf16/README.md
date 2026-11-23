# QA — PBI 24 / RF16 — Task 3855

**Retirada de participante e preservação do histórico.** Execução em 23/11/2026, America/Sao_Paulo. Base: `8ff09fa`.

## Resultado do aceite

**APROVADO nos fluxos da task 3855.** Retirada real persistida, segunda tentativa rejeitada, novos agendamentos bloqueados e dados anteriores preservados e consultáveis. Foram usados exclusivamente dados fictícios em banco QA separado do desenvolvimento.

| Verificação | Resultado |
|---|---|
| Backend focado em RF16, agendamento e histórico | 54 aprovados, zero falhas/erros/ignorados |
| Novos testes HTTP com PostgreSQL real | 9 aprovados, incluídos nos 54 acima |
| E2E completo: acompanhamento + retirada | 5 aprovados (3 existentes + 2 novos) |
| Repetição exclusiva dos dois E2E RF16 | 4 aprovações, sem retries |
| Regressão Vitest | 359 aprovados em 62 arquivos |
| Regressão node:test | 67 aprovados |
| ESLint completo, TypeScript E2E e build web | Aprovados |
| Maven `-Ppostgres-it verify` | Aprovado, incluindo gate de cobertura |

Na execução Maven ampliada, o Surefire informou 484 testes, com 469 aprovados e 15 ignorados de outras suítes opt-in; o Failsafe executou mais 5 testes RF11 com aprovação. **Nenhum teste RF16 foi ignorado.** Essa execução não revalidou a falha de autorização RF15-QA-01: sua variável opt-in não foi habilitada.

## Ambiente e alcance

Java 21, Spring Boot 3.3.5, PostgreSQL 16 em `docker-compose.qa.yml`, Node 24 e Playwright/Chromium. Porta 55432 para o banco QA; portas 18080 e 4173 para API e web E2E.

- Os testes existentes `ParticipantWithdrawalApiTest` validam contratos/segurança com o serviço simulado; `ParticipantWithdrawalServiceTest` valida as regras com repositórios simulados.
- O novo `ParticipantWithdrawalHttpPersistenceTest` usa MockMvc com JWT, usuários persistidos, controllers, serviços, repositórios e PostgreSQL reais. Cada requisição termina sua transação; a leitura posterior por JDBC/GET confirma a gravação fora do contexto de persistência da requisição.
- Os E2E usam navegador, build web de produção, API e banco reais. Não há mocks ou interceptação de HTTP. A massa prévia é preparada por SQL; a retirada ocorre pela interface. As tentativas diretas de repetir a retirada e de agendar usam HTTP real.
- O suporte Java de QA tornou-se público para reutilização na suíte de candidatos. A fixture Playwright agora aceita identificação da task, permite preparar visitas/atividades adicionais e remove todos os registros daquele estudo por IDs. O login foi extraído para um helper compartilhado.
- Não houve alteração das regras de produção. Não foram testados mobile ou navegadores diferentes de Chromium desktop.

## Cenários executados

| ID | Cenário e resultado esperado | Evidência | Resultado |
|---|---|---|---|
| RF16-01 | Coordenador registra retirada: 201, data do servidor, motivo normalizado e responsável gravados | HTTP/PostgreSQL e E2E | Aprovado |
| RF16-02 | GET posterior e novo login recuperam retirada persistida | HTTP/JDBC e reload no navegador | Aprovado |
| RF16-03 | Cancelar confirmação não registra retirada; confirmação exige aceite | E2E e testes do diálogo | Aprovado |
| RF16-04 | Duas visitas AGENDADA são canceladas com uma auditoria por visita | HTTP/PostgreSQL | Aprovado |
| RF16-05 | Visitas REALIZADA, AUSENTE e CANCELADA mantêm IDs, datas e situações | Histórico completo antes/depois | Aprovado |
| RF16-06 | Resultado, observação, data e auditoria anteriores permanecem inalterados | Comparação integral de linhas SQL, API e tela | Aprovado |
| RF16-07 | Candidato e participante permanecem registrados; outro participante não é retirado nem tem sua visita cancelada | HTTP/PostgreSQL | Aprovado |
| RF16-08 | Retirada duplicada: 409 sem substituir motivo/data/autor nem criar nova auditoria | HTTP/PostgreSQL e E2E | Aprovado |
| RF16-09 | Segundo navegador com confirmação desatualizada: 409, sem falso sucesso; listagem atualizada | E2E com dois contextos | Aprovado |
| RF16-10 | Novo agendamento para retirado: 422 e nenhuma inserção | HTTP/PostgreSQL e E2E | Aprovado |
| RF16-11 | Alterar agendamento de participante ativo para o retirado: 422 e registro original inalterado | HTTP/PostgreSQL | Aprovado |
| RF16-12 | Alterar agendamento cancelado pela retirada: 422 | E2E com HTTP real | Aprovado |
| RF16-13 | Interface remove ação de retirada e impede novo agendamento; aviso quando todos foram retirados | E2E e testes web existentes | Aprovado |
| RF16-14 | Pesquisador consulta participante, histórico e avaliação anterior sem ação de retirada | E2E e API | Aprovado |
| RF16-15 | ADMIN/PESQUISADOR/PARTICIPANTE não registram: 403, sem retirada/cancelamento no banco | HTTP/PostgreSQL | Aprovado |
| RF16-16 | Sem token: 401; estudo incompatível: 404; motivo com 501 caracteres: 400; participante ativo sem retirada: GET 404 | API e HTTP/PostgreSQL | Aprovado |
| RF16-17 | Sem visitas, corpo ausente ou motivo em branco: retirada com motivo nulo e zero cancelamentos | HTTP/PostgreSQL | Aprovado |

A comparação da data entre POST e GET admite até um microssegundo: o `Instant` do servidor pode conter nanossegundos, enquanto o PostgreSQL persiste microssegundos. O ajuste foi feito na asserção; não houve mudança na data produzida pela aplicação.

## Reprodução

### Backend com PostgreSQL real

Na raiz, PowerShell, com Java 21, Maven e Docker disponíveis:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
$env:RUN_RF16_DB_TESTS='true'
mvn -B -f backend/pom.xml '-Dtest=ParticipantWithdrawal*Test,ScheduledVisitServiceTest,ParticipantHistoryServiceTest' test

# Mesma configuração habilitada no job PostgreSQL do CI:
mvn -B -f backend/pom.xml -Ppostgres-it verify
```

`RUN_RF16_DB_TESTS=true` é obrigatório para a nova suíte HTTP/PostgreSQL; sem ele, ela é ignorada. O suporte usa `QA_DB_URL`, `QA_DB_USER` e `QA_DB_PASSWORD`, com padrões `jdbc:postgresql://localhost:55432/clinicalstudypb_qa`, `qa`, `qa`. Usar exclusivamente banco descartável de QA. Nesta execução local foi usado `-o` no Maven porque as dependências estavam em cache.

### E2E de retirada

Com o banco QA iniciado, na pasta `web/`:

```powershell
npm ci
npx playwright install chromium
npm run test:e2e -- retirada.spec.ts

# Repetição com novas massas:
npm run test:e2e -- retirada.spec.ts --repeat-each=2

# Acompanhamento e retirada juntos:
npm run test:e2e
npx playwright show-report
```

Em Linux, usar `npx playwright install --with-deps chromium`. `npm run test:e2e` empacota backend e web, verifica tipos e gerencia os dois servidores. Para repetir após builds preparados, foi executado `npx playwright test retirada.spec.ts --repeat-each=2`. O modo offline Maven pode ser ativado com `$env:E2E_MAVEN_OFFLINE='true'` quando as dependências já estiverem em cache.

O teste principal prepara uma visita realizada com avaliação fictícia e uma visita agendada. Registra a retirada como coordenador, confere cancelamento/auditoria, tenta duplicar e agendar, recarrega e autentica novamente, e consulta a avaliação anterior como pesquisador responsável. O segundo teste abre duas confirmações antes da primeira gravação, verificando o conflito real da segunda tentativa.

## Evidências

- [Backend RF16: 54 aprovados](logs/backend.log)
- [Maven verify, integrações e gate de cobertura](logs/backend-verify.log)
- [E2E completo: 5 aprovados](logs/e2e.log) e [JUnit](logs/e2e-junit-all.xml)
- [RF16 repetido: 4 aprovações](logs/e2e-rf16-repeat.log) e [JUnit](logs/e2e-junit-rf16.xml)
- [Regressão web](logs/web.log) e [lint/tipos](logs/checks.log)
- [Retirada persistida após novo login](capturas/retirada-persistida.png)
- [Novo agendamento bloqueado](capturas/agendamento-bloqueado.png)
- [Histórico e avaliação anterior preservados](capturas/historico-preservado.png)
- [Tentativa duplicada rejeitada na tela com 409](capturas/duplicidade-409.png)

As capturas são produzidas automaticamente pelos E2E. Em falha, o Playwright preserva screenshot, vídeo e trace nos diretórios ignorados pelo Git (`web/test-results/` e `web/playwright-report/`). O job web existente passa a executar também `retirada.spec.ts`; o job PostgreSQL habilita a suíte RF16 e publica seus relatórios Surefire. A execução remota no GitHub Actions ainda depende do push/PR; não foi declarada como aprovada.

## Limpeza e conclusão

As fixtures removem apenas seus próprios registros, mesmo quando uma asserção falha, preservando o banco de desenvolvimento. O E2E verifica a ausência do estudo/usuários gerados no teardown. API/web são encerradas pelo Playwright; na raiz, remover o contêiner QA ao final com `docker compose -f docker-compose.qa.yml rm --stop --force qa-db`.

A [verificação final de limpeza](logs/limpeza.log) encontrou zero usuários e estudos residuais das massas HTTP/E2E. As portas 18080/4173 ficaram livres e o contêiner QA criado para a execução foi removido.

Os critérios específicos da task 3855 foram atendidos nos fluxos executados: retirada persistida, unicidade preservada, bloqueio de novos agendamentos e histórico anterior disponível. A aprovação desta task não encerra o defeito RF15-QA-01 de acesso a estudo sem vínculo, que continua fora desta entrega.
