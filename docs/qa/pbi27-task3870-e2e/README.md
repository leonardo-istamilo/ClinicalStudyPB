# QA — PBI 27 / Task 3870 — E2E web de acompanhamento

Execução: **23/11/2026**, America/Sao_Paulo. Branch: `test/3870-e2e-acompanhamento-web`. Base: `e6d2ba2`.

## Entrega e critério de aceite

Automação ponta a ponta em **Chromium → build web de produção → API Spring Boot → PostgreSQL 16**. A task cobre o acompanhamento de visitas da Sprint 3: agendamento (RF12), situação/auditoria (RF13) e consulta do histórico pelo pesquisador (RF15).

**Resultado: aprovado para o escopo da task 3870.** Três cenários parametrizados, executados duas vezes no comando completo: **6 aprovações, zero falhas, sem retries**. A massa é fictícia, com UUIDs e credenciais gerados por teste; o teardown remove somente os registros criados por aquele cenário e verifica a limpeza.

Não há mocks de HTTP, interceptação de respostas, JWT injetado no navegador nem sessão demonstrativa. O PostgreSQL prepara somente os pré-requisitos (usuários, estudo, candidato elegível, aceite fictício, inclusão e visita prevista). O agendamento e a alteração de situação são feitos pela interface e persistidos pela API real.

## Fluxo automatizado

Cada cenário executa estes passos:

1. Acessar a rota protegida de agendamentos e realizar login pela interface como coordenador.
2. Abrir o formulário, selecionar participante incluído e visita prevista, preencher uma data futura (sete dias após a execução) e horário.
3. Confirmar HTTP 201, payload/IDs/horário corretos, uma linha na listagem, situação AGENDADA e gravação no PostgreSQL.
4. Registrar a situação pelo diálogo de confirmação, verificando HTTP 200, atualização da interface e estado final sem novas ações de transição.
5. Conferir no banco uma única auditoria com situação anterior AGENDADA, nova situação, coordenador responsável e data da alteração.
6. Recarregar a página, realizar novo login e confirmar que a situação permaneceu persistida.
7. Abrir outro contexto de navegador, entrar como pesquisador responsável pelo estudo e consultar a mesma situação sem ações de agendamento/alteração.
8. Abrir o histórico pelo link do participante e verificar a visita e sua situação.
9. Remover a massa fictícia e confirmar ausência dos usuários/estudo criados.

O novo login após reload é intencional: o contrato atual da aplicação mantém o JWT apenas em memória.

| Cenário | Situação final | Repetições na execução final | Resultado |
|---|---|---|---|
| E2E-3870-01 | REALIZADA | 2 | Aprovado |
| E2E-3870-02 | AUSENTE | 2 | Aprovado |
| E2E-3870-03 | CANCELADA | 2 | Aprovado |

## Reprodução local

Pré-requisitos: Node 24, npm, Java 21, Maven no PATH e Docker com suporte ao PostgreSQL 16. Reservar portas **55432** (QA), **18080** (API) e **4173** (web).

Na raiz, PowerShell:

```powershell
docker compose -f docker-compose.qa.yml up -d --wait
Set-Location web
npm ci
npx playwright install chromium
npm run test:e2e
```

Em Linux, instalar o navegador e bibliotecas com `npx playwright install --with-deps chromium`. Os demais comandos npm são os mesmos. O comando Docker é executado na raiz; os comandos npm, em `web/`.

O executor empacota o backend com `mvn -DskipTests package`, verifica TypeScript da aplicação e do E2E e gera a build Vite com a URL da API de QA. O Playwright inicia e encerra API/web automaticamente, espera os endpoints ficarem disponíveis e recusa reutilizar servidores existentes. Os testes unitários continuam nos jobs próprios do CI; o empacotamento E2E não substitui sua execução.

Para reproduzir a verificação de repetibilidade:

```powershell
npm run test:e2e -- --repeat-each=2
```

Se todas as dependências Maven já estiverem em cache, o modo offline usado nesta execução local é opcional:

```powershell
$env:E2E_MAVEN_OFFLINE='true'
npm run test:e2e -- --repeat-each=2
```

Para executar somente o navegador após builds já preparados: `npx playwright test`. Para verificar os tipos dos testes: `npm run test:e2e:types`.

### Isolamento do ambiente

O banco é fixado em `clinicalstudypb_qa`, host `127.0.0.1`, com conferência de `current_database()` antes de inserir a massa. O padrão é porta 55432 e usuário/senha fictícios `qa`. As variáveis `E2E_DB_PORT`, `E2E_DB_USER` e `E2E_DB_PASSWORD` ajustam o acesso a esse banco local; o executor não aceita URL de produção ou de outro banco. Seeding de desenvolvimento desativado na API E2E.

A limpeza usa IDs específicos, sem `TRUNCATE`, limpeza global ou alterações no banco de desenvolvimento. Cada repetição recebe novos IDs. API e web são encerradas pelo Playwright; o contêiner QA é gerenciado pelo comando Docker acima. Após terminar, na raiz: `docker compose -f docker-compose.qa.yml rm --stop --force qa-db`.

Na execução registrada, a consulta SQL final encontrou zero usuários `e2e-3870-%@example.test` e zero estudos `Estudo fictício E2E 3870 %`. As portas 18080/4173 ficaram livres e o contêiner descartável QA foi removido, preservando o banco de desenvolvimento.

## CI e artefatos

O job `web-e2e` de [ci.yml](../../../.github/workflows/ci.yml) executa em push/PR com PostgreSQL próprio, Java 21, Node 24 e Chromium. Executa `npm ci`, instala navegador/dependências Linux e chama o mesmo `npm run test:e2e`. Publica `web-e2e-3870-report` por sete dias, inclusive quando há falha.

- `web/playwright-report/`: relatório HTML; abrir com `npx playwright show-report` em `web/`.
- `web/test-results/e2e-junit.xml`: resultado estruturado.
- Screenshots das três situações anexadas ao relatório.
- Em falhas: screenshot, vídeo e trace; abrir o trace com `npx playwright show-trace <arquivo.zip>`.

Diretórios gerados ficam fora do Git e da varredura do ESLint. Foram versionados abaixo somente resultados e capturas da execução local. **A execução remota no GitHub Actions ainda depende do push/PR; não foi declarada como aprovada.**

## Validação e evidências

| Verificação | Resultado |
|---|---|
| Backend empacotado, tipos da aplicação/E2E e build de produção | Aprovado pelo comando completo |
| E2E Chromium, três situações repetidas duas vezes | 6 aprovados |
| Regressão Vitest | 359 testes aprovados, 62 arquivos |
| Regressão node:test | 67 testes aprovados |
| ESLint completo | Aprovado |
| Tipos E2E e sintaxe do executor Node | Aprovado |

- [Execução completa E2E e build](logs/e2e.log)
- [JUnit da execução final](logs/e2e-junit.xml)
- [Regressão web](logs/regressao-web.log)
- [Lint, tipos e sintaxe](logs/checks.log)
- [Situação REALIZADA após reload e novo login](capturas/realizada.png)
- [Situação AUSENTE após reload e novo login](capturas/ausente.png)
- [Situação CANCELADA após reload e novo login](capturas/cancelada.png)

Durante a construção do teste, as asserções foram ajustadas para comparar instantes ISO equivalentes com/sem milissegundos e localizar as situações pelo nome acessível da célula (o badge inclui um ícone no texto). O ESLint passou a ignorar os relatórios gerados, evitando varrer arquivos que o Playwright recria. Esses ajustes foram feitos na automação, sem mudança no comportamento de produção.

## Limites

Esta entrega cobre um fluxo de acompanhamento com três situações finais em Chromium desktop. Não representa homologação completa de RF14/RF15, de mobile ou de todos os navegadores. **O defeito de autorização RF15-QA-01 do PBI 23 permanece aberto**: o pesquisador deste E2E é o responsável pelo estudo, e esta suíte não substitui os testes de acesso sem vínculo já reprovados. Nenhum teste existente foi desabilitado e nenhuma regra de produção foi alterada para obter aprovação.

Referências de implementação: [servidores gerenciados pelo Playwright](https://playwright.dev/docs/test-webserver) e [fixtures com preparação/teardown](https://playwright.dev/docs/test-fixtures).


## Atualização de estado — 23/11/2026

O trecho acima preserva a situação **no momento da execução original da Task #3870**. Após esse registro, a Task **#3871** corrigiu o defeito de autorização **RF15-QA-01** com vínculo explícito à equipe do estudo e revalidou os testes de isolamento. Consulte o [relatório de regressão final](../pbi27-task3871-regressao/README.md) e a [Release 2](../../../releases/release2/README.md). A falha original continua documentada como evidência histórica, mas **não deve ser apresentada como aberta na versão revalidada**.
