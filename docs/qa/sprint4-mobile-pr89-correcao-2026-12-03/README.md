# QA do PR 89 — correções de sessão e visitas

Rodada **R17**, executada em **03/12/2026**, **America/Sao_Paulo**, na **Sprint 4**. Revalida as três falhas encontradas na [R16](../sprint4-mobile-pr89-2026-12-03/README.md), preservada integralmente com seus logs, capturas e reprovações.

**Resultado: os três defeitos foram corrigidos e revalidados em Jest e Chromium com API/PostgreSQL reais.** A execução nativa Android/iOS permanece pendente. A rodada cobre alterações no mobile; os resultados backend/web da R16 não foram atribuídos a uma nova execução.

| Referência | Valor |
|---|---|
| PR | [#89 — Feature/mobile sprint3](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/89) |
| Commit-base | `9afa688732cd83f18dd41eb3f7431143bb1d886d` |
| Versão testada | Commit-base **com alterações locais**, identificadas no [patch](relatorios/correcao-mobile.patch) e nos hashes do [resumo](relatorios/resumo-execucao.json) |
| Rodada anterior | [R16 — revisão e falhas originais](../sprint4-mobile-pr89-2026-12-03/README.md) |
| Código alterado | Sessão/cliente HTTP, tela e componentes de visitas, tipos, testes e roteiro de QA mobile |
| Publicação remota | Não realizada; sem declaração de CI ou atualização do Azure |

## Resultados

| Verificação | Resultado | Evidência |
|---|---|---|
| Jest mobile completo | **97 aprovados em 14 suítes**, zero falhas/erros/ignorados | [Log](logs/mobile-tests.log) |
| Testes novos de regressão | **10 aprovados**, incluídos nos 97 | [Fonte preservada](scripts/AuthenticatedVisits.regression.test.tsx), [arquivo permanente](../../../mobile/__tests__/AuthenticatedVisits.regression.test.tsx) |
| Cobertura mobile | **90,66% linhas**, 88,97% instruções, 85,92% ramificações e 93,80% funções | [Clover](relatorios/mobile-clover.xml), [LCOV](relatorios/mobile-lcov.info) |
| Expo lint completo | Código 0 | [Log](logs/mobile-lint.log) |
| TypeScript | Código 0 | [Log](logs/mobile-types.log) |
| Bundles Android, iOS/Hermes e Web | Gerados, código 0 | [Log](logs/mobile-export.log) |
| Exercício Chromium → Expo Web → API → PostgreSQL | **13 registros de verificações aprovadas**, incluindo os três defeitos | [Log](logs/mobile-api-real.log), [JSON](relatorios/mobile-api-real.json), [roteiro preservado](scripts/qa-participant-web.cjs) |
| Console do exercício real | Sem erros JavaScript nem `Unexpected text node`; sem alteração de CSS/toast | [Último registro do exercício](relatorios/mobile-api-real.json), [log Expo](logs/expo.log) |

Os 97 testes incluem os 87 existentes na R16 e 10 novos. Não somar os três testes adicionais reprovados da R16 aos resultados da R17: eles pertencem à versão anterior. Os 13 registros do exercício real agrupam vários passos, não representam 13 métodos Jest.

Uma execução focada intermediária registrou **28 aprovações e uma falha**: o teste ainda aguardava uma mensagem dentro da tela protegida, que agora era desmontada pelo 401. O [log intermediário](logs/intermediario-teste-401.log) foi preservado. O teste permanente passou a conferir a sessão anônima, o erro do contexto, a limpeza do token e a ausência da área protegida; a suíte completa final passou sem enfraquecer o resultado esperado.

## Correções e rastreabilidade

| Defeito | R16 | Correção | Revalidação R17 |
|---|---|---|---|
| **MOB89-QA-01** | 401 mantinha token e rota protegida | O cliente notifica o contexto quando um Bearer recebe 401. O contexto invalida a sessão imediatamente, solicita a remoção do token e o guard retorna ao login. | Jest e usuário real desativado durante o uso: sessão removida do `sessionStorage`, rota `/`, mensagem de expiração. |
| **MOB89-QA-02** | Retorno à aba preservava data e situação antigas | `useFocusEffect` busca visitas e solicitações a cada foco; o cleanup ignora respostas da consulta anterior após perder foco. | Jest e coordenador aprovando pela API: retornar à aba exibe aprovação e nova data sem reload. |
| **MOB89-QA-03** | Histórico não mostrava situação da solicitação | O histórico também associa cada visita à solicitação mais recente. Um componente de situação é compartilhado com as próximas visitas, sem passar ações ao histórico. | Jest e visita com horário original tornado passado no banco QA: solicitação pendente visível no histórico, sem confirmar/reagendar. |

Os testes também cobrem 401 simultâneos com uma única limpeza, resposta de token antigo que não invalida a sessão atual, login sem Bearer que não encerra outra sessão, falha de armazenamento que mantém a área fechada, solicitações aprovadas/rejeitadas em visitas canceladas e resposta antiga que não sobrescreve dados após novo foco.

O aviso `Unexpected text node` registrado na R16 foi corrigido evitando que condições com strings vazias produzam filhos de `View` em `VisitActions`. O exercício R17 não usa a intervenção de CSS no toast aplicada no roteiro histórico.

Referências de implementação: [cliente HTTP](../../../mobile/src/services/apiClient.ts), [contexto](../../../mobile/src/auth/AuthContext.tsx), [tela de visitas](../../../mobile/src/app/%28participant%29/visits.tsx), [situação compartilhada](../../../mobile/src/components/VisitRescheduleStatus.tsx). A atualização por foco segue a [documentação de foco do Expo Router](https://docs.expo.dev/router/reference/focus-handling/), consultada junto à referência do SDK 58.

## Capturas da revalidação

- [Aprovação e data atualizadas após retornar à aba](capturas/visitas-atualizadas.png).
- [Solicitação pendente no histórico, sem ações](capturas/historico-reagendamento-pendente.png).
- [Retorno ao login após 401 e remoção do token](capturas/sessao-invalidada-401.png).

As três imagens foram conferidas visualmente antes do arquivamento. No roteiro R17, a navegação aguarda a URL e a seleção da aba antes das asserções e da captura; isso evita usar uma imagem de outra tela como comprovação.

## Ambiente e reprodução

Windows/PowerShell, Java 21, Spring Boot, Expo SDK 58 e Chromium/Playwright. O backend não foi alterado. Foi reutilizado o PostgreSQL 18 **temporário de QA**, isolado do desenvolvimento, em `127.0.0.1:55432`, banco `clinicalstudypb_qa`; o CI usa PostgreSQL 16. API em `127.0.0.1:18081`, Expo em `localhost:18082`. Viewport de 390 × 844, locale `pt-BR` e timezone `America/Sao_Paulo`.

Comandos executados na pasta `mobile/`:

```powershell
npm run test:ci -- --runInBand
npm run lint -- --no-cache
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\expo.cmd export --platform all --output-dir ../backend/target/review89-r17-bundles
```

Para repetir somente as regressões:

```powershell
# mobile/
.\node_modules\.bin\jest.cmd --ci --runInBand --runTestsByPath __tests__/AuthenticatedVisits.regression.test.tsx
```

Para repetir o exercício real, use um banco **descartável de QA**, migrado, na porta 55432, com usuário/senha `qa` e o DataSeeder habilitado. A conta de participante deve iniciar sem vínculos fora da massa deste roteiro. Configure a API com `DB_URL=jdbc:postgresql://127.0.0.1:55432/clinicalstudypb_qa`, `SERVER_PORT=18081`, `SEED_ENABLED=true`, `SEED_PASSWORD=Senha@123` e `CORS_ORIGINS=http://localhost:18082,http://127.0.0.1:18082`.

Inicie o Expo em outro terminal, dentro de `mobile/`:

```powershell
$env:EXPO_PUBLIC_API_URL='http://127.0.0.1:18081'
$env:CI='1'
.\node_modules\.bin\expo.cmd start --localhost --port 18082
```

Instale também as dependências de `web/` e o Chromium do Playwright. Execute o [roteiro permanente](../../../mobile/scripts/qa-participant-web.cjs) da raiz:

```powershell
node mobile/scripts/qa-participant-web.cjs
```

A saída padrão fica em `backend/target/review89-r17/`; `QA_OUTPUT_DIR` permite selecionar outro destino. O script só conecta ao banco QA e prepara dados fictícios. Remove a massa anterior com o título `Estudo QA PR89`, cria novas visitas e executa as operações pela interface/API. Para o caso temporal, cria uma solicitação pela API e altera exclusivamente o horário da visita fictícia no banco para simular seu vencimento. Ao final, reativa o usuário fictício e encerra o navegador; a massa permanece para inspeção no banco descartável. Não executar esse roteiro em paralelo com outra execução que use a mesma massa.

## Histórico preservado e limites

A R16 permanece sem alterações, inclusive suas três falhas, seus 87 testes existentes aprovados e seus resultados backend/web/E2E. O [índice de QA](../README.md) acrescenta R17 e mostra **Reprovado R16 → Aprovado R17** nos mesmos cenários. O [README mobile](../../../mobile/README.md) conserva o registro anterior de 66 testes, acrescenta R16/R17 e atualiza o comportamento e as pendências atuais.

Os logs R17 estão em UTF-8, sem ANSI e sem trechos JWT. O [manifesto SHA-256](relatorios/manifesto-sha256.json) identifica as evidências; o [resumo](relatorios/resumo-execucao.json) identifica também os arquivos de código testados e o patch. Os snapshots de teste/roteiro nesta pasta são evidência; os arquivos executáveis permanentes ficam em `mobile/`.

A [conferência do arquivamento](relatorios/verificacao-arquivamento.json) valida os hashes da R16 e R17, os arquivos de código, o patch, os links e as contagens. O [registro final do ambiente](logs/ambiente-final.log) confirma banco/servidores desligados e ADB sem dispositivos.

**Execução nativa pendente:** geração de bundles não exercita SecureStore nem gestos/navegação em Android/iOS. Essa pendência não foi marcada como aprovada. Nenhuma suíte backend/web foi reexecutada nesta rodada, pois esses módulos não receberam alterações; os testes reais percorreram a API existente. Não houve validação de CI remoto.

API, Expo e PostgreSQL temporários foram encerrados após a revalidação. O cluster descartável permanece desligado em `backend/target/`; não foram versionados banco, dependências ou bundles.
