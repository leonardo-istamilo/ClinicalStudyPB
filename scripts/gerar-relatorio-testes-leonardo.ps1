# Executar depois de: mvn.cmd -f backend/pom.xml "-DforkCount=1" clean verify
# Consolida os XML existentes; nao executa testes nem modifica o codigo Java.
param(
    [string]$PastaSaida = 'releases/release1/evidencias/testes-leonardo',
    [switch]$IncluirSnapshotLocal
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$git = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $git) { $git = 'C:\Program Files\Git\cmd\git.exe' }
$commit = & $git -C $root rev-parse HEAD
if ($LASTEXITCODE -ne 0) { throw 'Nao foi possivel identificar o commit.' }
$changes = @(& $git -C $root status --porcelain -- backend)
if ($changes.Count -and -not $IncluirSnapshotLocal) { throw 'Ha alteracoes em backend. Registre o codigo ou use -IncluirSnapshotLocal para preservar o codigo testado sem atribui-lo apenas ao HEAD.' }
$reports = Join-Path $root 'backend/target/surefire-reports'
$coverage = Join-Path $root 'backend/target/site/jacoco/jacoco.xml'
if (-not (Test-Path $coverage)) { throw 'Execute clean verify com sucesso antes de gerar o relatorio: jacoco.xml ausente.' }
$files = @(Get-ChildItem $reports -Filter 'TEST-*.xml')
if (-not $files.Count) { throw 'Relatorios Surefire ausentes.' }
$testNames = @('CriterionServiceTest','PlannedVisitServiceTest','PlannedVisitApiTest','StudyStatusServiceTest','CandidateServiceTest','CandidateEvaluationTest','EligibilityEvaluationServiceTest','EligibilityEvaluationApiTest','CandidateConsentServiceTest','CandidateConsentGetApiTest','IncludedParticipantTest','IncludedParticipantServiceTest','ParticipantInclusionApiTest')
if (Test-Path (Join-Path $root 'backend/src/test/java/br/edu/uepb/clinicalstudypb/visit/VisitActivityServiceTest.java')) { $testNames += 'VisitActivityServiceTest' }
$serviceNames = @('criteria/CriterionService','visit/PlannedVisitService','visit/VisitActivityService','study/StudyService','candidate/CandidateService','candidate/EligibilityEvaluationService','candidate/CandidateConsentService','candidate/IncludedParticipantService')
$rows = @(); $total = 0; $fail = 0; $errors = 0; $skipped = 0
foreach ($file in $files) {
    [xml]$doc = Get-Content $file.FullName -Raw
    $s = $doc.testsuite
    $total += [int]$s.tests; $fail += [int]$s.failures; $errors += [int]$s.errors; $skipped += [int]$s.skipped
    $short = ([string]$s.name -split '\.')[-1]
    if ($short -in $testNames) { $rows += "| $short | $($s.tests) | $($s.failures) | $($s.errors) | $($s.skipped) |" }
}
if ($rows.Count -ne $testNames.Count) { throw 'Faltam classes de teste do recorte; confira os XML da execucao.' }
[xml]$jacoco = Get-Content $coverage -Raw
$covered = 0; $missed = 0; $classRows = @()
foreach ($pkg in $jacoco.report.package) {
    foreach ($class in $pkg.class) {
        $name = [string]$class.name
        if (-not ($serviceNames | Where-Object { $name.EndsWith('/' + $_) })) { continue }
        $line = $class.counter | Where-Object { $_.type -eq 'LINE' }
        $c = [int]$line.covered; $m = [int]$line.missed
        $covered += $c; $missed += $m
        $pct = if (($c + $m) -gt 0) { (100.0 * $c / ($c + $m)).ToString('F2') } else { 'N/A' }
        $classRows += "| $(($name -split '/')[-1]) | $c | $m | $pct% |"
    }
}
if ($classRows.Count -ne $serviceNames.Count) { throw 'Faltam classes de negocio no JaCoCo.' }
$percent = (100.0 * $covered / ($covered + $missed)).ToString('F2')
$out = [IO.Path]::GetFullPath((Join-Path $root $PastaSaida))
$allowed = [IO.Path]::GetFullPath((Join-Path $root 'releases/release1/evidencias')) + [IO.Path]::DirectorySeparatorChar
if (-not $out.StartsWith($allowed, [StringComparison]::OrdinalIgnoreCase)) { throw 'A pasta de saida deve ficar em releases/release1/evidencias.' }
New-Item -ItemType Directory -Force $out | Out-Null
$state = 'Backend sem alteracoes locais.'
if ($changes.Count) {
    $state = 'Commit-base mais alteracoes locais; codigo preservado em snapshot-backend. Nao atribuir esta execucao apenas ao commit-base.'
    $snapshot = Join-Path $out 'snapshot-backend'
    New-Item -ItemType Directory -Force $snapshot | Out-Null
    Copy-Item -LiteralPath (Join-Path $root 'backend/src') -Destination $snapshot -Recurse -Force
    Copy-Item -LiteralPath (Join-Path $root 'backend/pom.xml'), (Join-Path $root 'backend/lombok.config') -Destination $snapshot -Force
    Get-ChildItem $snapshot -Recurse -File | ForEach-Object {
        [pscustomobject]@{ Path=$_.FullName.Substring($snapshot.Length + 1); SHA256=(Get-FileHash $_.FullName -Algorithm SHA256).Hash }
    } | Export-Csv (Join-Path $out 'snapshot-sha256.csv') -NoTypeInformation -Encoding UTF8
}
$date = [TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'E. South America Standard Time').ToString('yyyy-MM-dd HH:mm:ss')
$lastResult = ($files | Sort-Object LastWriteTime -Descending | Select-Object -First 1).LastWriteTime.ToString('yyyy-MM-dd HH:mm:ss')
$text = @"
# Relatorio de testes backend — contribuicoes de Leonardo

Este relatorio consolida testes existentes relacionados as contribuicoes de Leonardo na Release 1. As classes sao compartilhadas com a equipe: o recorte nao atribui a Leonardo autoria exclusiva dos testes ou funcionalidades.

| Registro | Valor |
|---|---|
| Commit presente na consolidacao | $commit |
| Estado do codigo testado | $state |
| Consolidacao (America/Sao_Paulo) | $date |
| Ultimo XML Surefire (horario local) | $lastResult |
| Comando de execucao previsto | mvn.cmd -f backend/pom.xml "-DforkCount=1" clean verify |
| Suite completa | $total testes; $fail falhas; $errors erros; $skipped ignorados |

O gerador le XML existentes. Quando ha alteracoes locais autorizadas, preserva as fontes em snapshot-backend e seus hashes em snapshot-sha256.csv. O responsavel deve confirmar que clean verify foi executado sobre esse codigo e anexar o resultado do comando; o hash atual sozinho nao comprova a origem dos XML.

## Testes relacionados ao trabalho de Leonardo

| Classe | Testes | Falhas | Erros | Ignorados |
|---|---:|---:|---:|---:|
$($rows -join "`n")

## Cobertura dos servicos relacionados

| Classe | Linhas cobertas | Linhas nao cobertas | Cobertura |
|---|---:|---:|---:|
$($classRows -join "`n")

Total do recorte: $covered / $($covered + $missed) linhas, $percent%. O percentual usa a soma das linhas, nao a media dos percentuais. Inclui os oito servicos listados; exclui controllers, DTOs, entidades, repositories e configuracoes. Mede os servicos relacionados ao trabalho analisado, com a suite completa em execucao; nao comprova isoladamente os 80% de todo o codigo de negocio do projeto nem cobertura exclusiva de testes escritos por Leonardo.

## Limites

- API testada com Spring MVC Test e dependencias simuladas: nao demonstra persistencia real, migracoes ou fluxo E2E.
- Concorrencia real de RF11 (#3640), validacao QA de visitas (#3602) e validacao mobile (#3705) seguem na Sprint 3, conforme fechamento registrado.
- A consolidacao nao substitui o resultado final do Maven: verify pode falhar mesmo com testes aprovados.
- Consulte o roteiro de cenarios e reproducao em docs/roteiro-testes-leonardo.md.

## Evidencias

- [XML e resultados Surefire](surefire/)
- [Cobertura HTML JaCoCo](jacoco/index.html)
- [Cobertura XML JaCoCo](jacoco/jacoco.xml)
"@
Set-Content (Join-Path $out 'README.md') $text -Encoding UTF8
foreach ($item in @(@{Source=$reports; Target='surefire'}, @{Source=(Split-Path $coverage -Parent); Target='jacoco'})) {
    $destination = Join-Path $out $item.Target
    New-Item -ItemType Directory -Force $destination | Out-Null
    Get-ChildItem -LiteralPath $item.Source | Copy-Item -Destination $destination -Recurse -Force
}
Write-Host "Relatorio: $out/README.md"
Write-Host "Suite: $total testes; $fail falhas; $errors erros. Cobertura do recorte: $percent%."
