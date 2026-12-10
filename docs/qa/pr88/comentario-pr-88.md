**Correção do P2 — resposta antiga sobrescrevendo a agenda atualizada**

PR: [#88 — Gerenciamento web de confirmações e reagendamentos (RF19)](https://github.com/leonardo-istamilo/ClinicalStudyPB/pull/88). Validação realizada em 02/12/2026, sobre o commit `01498b326e0e57856aa9735cc18f052ab6c3b889` com a correção aplicada.

O `SchedulingProvider` agora identifica a consulta mais recente de cada estudo. Quando uma nova busca começa, as respostas das buscas anteriores deixam de atualizar a lista ou o estado de erro, mesmo que utilizem outro `AbortController`. O descarte ocorre também antes do tratamento de erros de autenticação. Consultas de estudos diferentes continuam independentes e o `AbortSignal` segue sendo respeitado.

Foram adicionados cinco casos de regressão: três respostas antigas com HTTP 200, 500 e 401; duas consultas concorrentes de estudos diferentes; e o fluxo pela interface em que a atualização manual termina antes da consulta inicial.

**Evidências**

| Verificação | Resultado | Registro |
| --- | --- | --- |
| Novos testes antes da correção | 4 falharam; 1 passou | [regressao-antes.log](regressao-antes.log) |
| Mesmos testes após a correção | 5 passaram | [regressao-depois.log](regressao-depois.log) |
| Suíte web completa — `npm test` | 401 testes Vitest + 67 testes Node passaram; 0 falhas | [testes-web.log](testes-web.log) |
| `npm run lint` | Aprovado; código de saída 0 | [lint-web.log](lint-web.log) |
| `npm run build` | Aprovado; código de saída 0 | [build-web.log](build-web.log) |
| `git diff --check` | Aprovado; código de saída 0 | [verificacao-diff.log](verificacao-diff.log) |

No cenário reproduzido, a atualização manual devolve a visita em `2099-02-20T12:30:00Z`. Depois chega a resposta inicial com `2099-01-10T12:30:00Z`. Antes da correção, a tela voltava à data antiga; após a correção, mantém a data recebida pela consulta mais recente. As datas são fictícias e as respostas HTTP são controladas pelos testes.

Arquivos alterados:

- `web/src/features/studies/visits/scheduling/context/SchedulingProvider.tsx`
- `web/src/features/studies/visits/scheduling/context/SchedulingProvider.real.test.tsx`
- `web/src/features/studies/visits/scheduling/pages/StudySchedulingPage.real.test.tsx`

A correção e os testes de regressão acompanham estes registros de validação.

A evidência anterior à correção foi obtida em uma cópia isolada do mesmo commit. Os cinco testes de regressão, a suíte web completa, o lint e o build foram reexecutados no checkout `ClinicalStudyPB` após a aplicação da correção.

E2E com navegador/API/PostgreSQL não foi executado nesta correção.
