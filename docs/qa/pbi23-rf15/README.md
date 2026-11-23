# QA — PBI 23 / RF15 — Histórico de visitas e avaliações

Execução: **23/11/2026**, America/Sao_Paulo. Base funcional: `0e32e10`; suporte de testes PostgreSQL introduzido no commit RF14 `1b4ec80`.

**Resultado: REPROVADO.** Backend: **18 testes executados, 16 aprovados e 2 falhas de autorização**, sem erros de infraestrutura ou testes ignorados. Web: **25 testes aprovados**. TypeScript e lint do teste adicionado aprovados. O critério de ausência de exposição entre estudos não foi atendido.

## Ambiente e alcance

Java 21, Spring Boot 3.3.5, PostgreSQL 16 descartável na porta 55432, migrations Flyway reais, React e Vitest/jsdom. Apenas dados fictícios. O seeding está desativado no suporte HTTP e a massa criada é removida por IDs após cada teste.

Ao final, a consulta SQL de limpeza encontrou zero usuários com e-mail `qa-visits-%@example.test` e zero estudos `Estudo fictício QA`, inclusive após os testes reprovados. O contêiner `qa-db` criado para a execução foi removido; o banco de desenvolvimento foi preservado.

`ParticipantHistoryApiTest` valida contratos e JWT com o serviço simulado; `ParticipantHistoryServiceTest` valida composição com repositórios simulados. O novo `ParticipantHistoryHttpIsolationTest` usa MockMvc, JWT, usuário persistido, serviço, repositórios e PostgreSQL reais, sem mocks de aplicação. Os registros são inseridos em transações concluídas antes das consultas.

Na web, página, hook, cliente HTTP, filtros, timeline e `ProtectedRoute` são reais. `fetch` e contextos auxiliares de estudo/visitas/lista de participantes são simulados. A lista simulada não comprova autorização de estudo no servidor; essa verificação está no teste backend. Não foram executados testes manuais em navegador, E2E navegador → API, mobile ou a suíte completa do projeto.

## Cenários e resultados

| ID | Cenário e expectativa | Evidência automatizada | Resultado |
|---|---|---|---|
| RF15-01 | Contrato do histórico: participante, estudo, visitas, status e avaliações | `ParticipantHistoryApiTest` | Aprovado |
| RF15-02 | Visitas em datas crescentes, mesmo inseridas fora de ordem | `ParticipantHistoryHttpIsolationTest` | Aprovado |
| RF15-03 | Avaliações da API em data decrescente; empate resolvido por ID, visitas ASC/resultados DESC | `ParticipantHistoryHttpIsolationTest` | Aprovado |
| RF15-04 | Dois participantes no mesmo estudo: cada consulta retorna somente suas visitas e avaliações | `ParticipantHistoryHttpIsolationTest` (consultas nos dois sentidos) | Aprovado |
| RF15-05 | Combinação estudo B + participante A: 404, sem registros | Serviço e HTTP com PostgreSQL | Aprovado |
| RF15-06 | Participante sem visitas: lista vazia; ID malformado: 400 | API e HTTP com PostgreSQL | Aprovado |
| RF15-07 | Admin/participante: 403; anônimo: 401, sem registros | API e HTTP com PostgreSQL | Aprovado |
| RF15-08 | Pesquisador sem vínculo com o estudo: acesso negado, sem avaliações | `refusesHistoryFromStudyWithoutUserAssociation[PESQUISADOR]` | **Reprovado: 200 e dados expostos** |
| RF15-09 | Coordenador sem vínculo com o estudo: acesso negado, sem avaliações | `refusesHistoryFromStudyWithoutUserAssociation[COORDENADOR]` | **Reprovado: 200 e dados expostos** |
| RF15-10 | Timeline em cronologia crescente de visitas e avaliações, com atividade, status e observações | `ParticipantHistoryPage.real.test.tsx`; `buildHistory.test.ts` | Aprovado |
| RF15-11 | Filtros por situação, período e busca; limpeza de filtros | Página e `filterHistory.test.ts` | Aprovado |
| RF15-12 | Troca de participante/estudo oculta dados antigos durante carregamento | `ParticipantHistoryPage.real.test.tsx` | Aprovado |
| RF15-13 | Resposta atrasada do participante anterior é ignorada e requisição anterior é abortada | `ParticipantHistoryPage.real.test.tsx` | Aprovado |
| RF15-14 | Participante ausente da lista do estudo não gera consulta nem mostra dados anteriores | `ParticipantHistoryPage.real.test.tsx` | Aprovado |
| RF15-15 | Erro da API não vira estado vazio; nova tentativa funciona | `ParticipantHistoryPage.real.test.tsx` | Aprovado |
| RF15-16 | 401 direciona ao login; 403 ao acesso negado, sem conteúdo do histórico | `ParticipantHistoryPage.real.test.tsx` | Aprovado |
| RF15-17 | Rota permite pesquisador/coordenador e bloqueia admin/participante/anônimo antes do fetch | `ProtectedRoute` no teste da página | Aprovado |

A API retorna avaliações da mais recente para a mais antiga. A interface as transforma em ordem crescente para apresentação cronológica; essa diferença é explícita em `historyFromApi` e foi verificada.

## Defeito RF15-QA-01 — Exposição de histórico de estudo sem vínculo

**Severidade: alta. Status: aberto; bloqueia aceite do PBI 23.**

Regra esperada: a [matriz de permissões do projeto](../../../README.md) determina que pesquisador e coordenador só consultem estudos aos quais estejam vinculados (nota `**` de RF15). O aceite solicitado também exige ausência de exposição de estudos não autorizados.

### Reprodução automatizada

Na raiz, com Docker disponível:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
$env:RUN_RF15_DB_TESTS='true'
mvn -o -B -f backend/pom.xml '-Dtest=ParticipantHistoryHttpIsolationTest#refusesHistoryFromStudyWithoutUserAssociation' test
```

O comando executa os dois perfis e **deve falhar no estado atual**, reproduzindo o defeito. `-o` pressupõe dependências em cache; retirar se necessário. O suporte usa `QA_DB_URL/QA_DB_USER/QA_DB_PASSWORD`, com padrões `jdbc:postgresql://localhost:55432/clinicalstudypb_qa`, `qa`, `qa`. Usar exclusivamente banco descartável de QA.

### Preparação e requisição verificadas

1. Persistir um pesquisador A, um estudo cujo responsável é A e um participante incluído nesse estudo.
2. Persistir visita REALIZADA e avaliação com marcador `RESULTADO RESTRITO FICTÍCIO QA`.
3. Persistir outro usuário, sem associação com o estudo alvo: pesquisador B (com seu próprio estudo) ou coordenador C.
4. Gerar JWT válido para B/C e consultar `GET /api/studies/{estudoA}/included-participants/{participanteA}/history`.

**Esperado:** HTTP 403 (ou 404 para ocultar o recurso), sem visitas ou avaliações.

**Observado nos dois perfis:** HTTP 200, com IDs do estudo, participante, agendamento e resultado, nome da visita/atividade, situação, valor e data de registro da avaliação restrita. O log contém o corpo efetivamente retornado com a massa fictícia. Não há JWT nos registros de falha dos novos testes.

### Localização e consequência

`ParticipantHistoryController` verifica somente `hasAnyRole('PESQUISADOR','COORDENADOR')`. `ParticipantHistoryService.getHistory` verifica que o participante pertence ao estudo informado, mas não recebe a identidade do usuário e não valida sua associação com o estudo. Passar IDs consistentes do estudo alvo contorna a proteção por vínculo exigida no RF15.

O isolamento participante/estudo dos registros funciona quando se combina um participante com o estudo errado; isso não impede a leitura do estudo de outro profissional usando os IDs corretos. A correção precisa validar a autorização do usuário para o estudo antes de recuperar o histórico e manter os testes de regressão aprovados. Não houve alteração de código de produção nem abertura de issue externa nesta tarefa de QA.

## Reprodução da validação completa deste PBI

```powershell
# Raiz: PostgreSQL QA iniciado pelo comando acima
$env:RUN_RF15_DB_TESTS='true'
mvn -o -B -f backend/pom.xml '-Dtest=ParticipantHistory*Test' test
# Resultado atual: 18 executados, 2 falhas esperadas do defeito RF15-QA-01; exit 1.
Set-Location web
npm.cmd exec vitest run -- --configLoader runner src/features/studies/history
npm.cmd exec tsc -- -b
npm.cmd exec eslint -- src/features/studies/history/pages/ParticipantHistoryPage.real.test.tsx
```

Os testes PostgreSQL são opt-in: sem `RUN_RF15_DB_TESTS=true`, a suíte de isolamento é ignorada. A execução convencional sem a variável não pode ser usada como evidência de ausência da falha. Os testes não foram desabilitados nem ajustados para aceitar a exposição; a expectativa continua sendo negar acesso.

## Evidências

- [Backend: execução com 2 falhas de autorização e corpos retornados](logs/backend.log)
- [Web: 25 testes aprovados](logs/web.log)
- [TypeScript e lint](logs/checks.log)

Reexecutar RF15-QA-01 após a correção e só aprovar o PBI 23 quando ambos os perfis forem bloqueados e os demais cenários permanecerem aprovados.

## Atualização — task 3871

O resultado acima é o registro histórico da execução original. A task 3871 implementou autorização por vínculo explícito no estudo e reexecutou os dois cenários com a expectativa original de bloqueio. Consulte a [correção, revalidação e evidências atuais](../pbi27-task3871-regressao/README.md). As evidências originais de reprovação foram preservadas.
