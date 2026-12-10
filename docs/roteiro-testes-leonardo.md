# Testes das contribuicoes de Leonardo — roteiro

Roteiro histórico dos relatórios da Release 1. Para a regressão atual com PostgreSQL, consulte o [guia do backend](../backend/README.md#testes-e-cobertura) e a [rodada R21](qa/r2-final/README.md).

O relatorio usa os testes existentes dos modulos em que Leonardo trabalhou. O texto descreve o que foi verificado, sem atribuir autoria exclusiva de arquivos compartilhados e sem apresentar validacoes pendentes como concluidas.

Complemento de 11/11/2026: foram adicionados nove testes de atividades previstas. A nova suite passou com 250 testes e o mesmo recorte de oito servicos atingiu 92,44%. Consulte o [relatorio complementar](../releases/release1/evidencias/testes-leonardo-20261111/README.md) e o [registro com o log e a identificacao das fontes](../releases/release1/evidencias/testes-leonardo-20261111/execucao.md). O relatorio original de 10/11 foi preservado.

## 1. Conferir ambiente e codigo

Na raiz do projeto, em PowerShell:

```powershell
java -version
mvn.cmd -version
git rev-parse HEAD
git status --short -- backend
```

Usar Java 21. O ultimo comando deve estar vazio. Nao e necessario instalar Docker ou iniciar PostgreSQL para os testes atuais com mocks. Isso tambem significa que eles nao validam banco real.

## 2. Executar a suite completa e guardar a saida

```powershell
mvn.cmd -f backend/pom.xml "-DforkCount=1" clean verify 2>&1 | Tee-Object -FilePath testes-backend-execucao.txt
$LASTEXITCODE
```

Confirmar codigo 0 e BUILD SUCCESS. Em caso de falha, guardar o erro e investigar antes de declarar a execucao aprovada. A suite completa evita confundir a cobertura parcial de uma selecao de testes com a cobertura geral. O relatorio separa depois os resultados relacionados as contribuicoes de Leonardo.

## 3. Consolidar os resultados

```powershell
& .\scripts\gerar-relatorio-testes-leonardo.ps1
```

O arquivo gerado e releases/release1/evidencias/testes-leonardo/README.md. O script copia os XML Surefire e o HTML/XML JaCoCo para a mesma pasta. Execute imediatamente apos os testes, sem trocar de commit ou alterar o backend. Guarde junto o log do passo 2 e as versoes Java/Maven. Se a politica do PowerShell bloquear o script, informe a mensagem antes de alterar configuracoes do Windows.

Para preservar uma execucao anterior, escolha outra pasta. Quando ha alteracoes locais ainda sem commit, o modo abaixo identifica o commit-base e copia as fontes/POM com hashes; nao apresenta o HEAD como se contivesse essas alteracoes:

```powershell
& .\scripts\gerar-relatorio-testes-leonardo.ps1 -PastaSaida 'releases/release1/evidencias/testes-leonardo-20261111' -IncluirSnapshotLocal
```

Use uma pasta nova por execucao para nao misturar evidencias. Confirme o resultado do Maven antes de consolidar: o gerador le os XML, mas nao executa os testes nem atesta sozinho o sucesso do verify.

## 4. Conferir os cenarios

| RF / Tasks | O que observar nos testes | Referencia de contribuicao |
|---|---|---|
| RF05 — #3589/#3593 | Listagem ordenada e filtro por tipo; ajustes em testes compartilhados | 5170a4f |
| RF06 — #3598/#3601 | Criacao, ordem automatica, estudo inexistente, ordem duplicada, endpoints e permissoes | 7fd9be1, e590cd4 |
| RF07 — #3607 | Transicoes invalidas e estado ENCERRADO sem persistir alteracoes indevidas | f177e2a |
| RF08 — #3611/#3615 | Indice por estudo; testes de cadastro, duplicidade e estudo inexistente. Os mocks nao validam a migration do indice | 269c05a, 7d1c7d2 |
| RF09 — #3619/#3620/#3623 | Avaliacoes/respostas, elegivel, inelegivel, pendente e respostas inconsistentes | b3d02a2, 63dedc5, f13e1c0 |
| RF10 — #3628/#3631 | Consentimento, duplicidade e estados invalidos | 00d59de, 6c912b6 |
| RF11 — #3635/#3636/#3637 | Inclusao valida; bloqueios por elegibilidade, consentimento, duplicidade e lotacao | b48ae7e, a27c503, e0ddf9d |

O teste concorrente real de RF11 estava pendente no recorte deste roteiro. A Task #3640 foi exercitada posteriormente na [R07](qa/sprint2-pendencias-2026-11-12/README.md) e a concorrência pela última vaga voltou a ser exercitada na [R21](qa/r2-final/README.md).
