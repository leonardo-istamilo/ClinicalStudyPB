# Compativel com Windows PowerShell 5.1. Nao instala nem altera programas.
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$expectedNode = (Get-Content (Join-Path $projectRoot 'web/.nvmrc') -Raw).Trim()
[xml]$pom = Get-Content (Join-Path $projectRoot 'backend/pom.xml') -Raw
$expectedJava = [string]$pom.project.properties.'java.version'
$results = @()

function Add-Result($name, $status, $detail) {
    $script:results += [pscustomobject]@{ Componente = $name; Estado = $status; Detalhe = $detail }
}

function Get-ToolOutput($command, $arguments) {
    if (-not (Get-Command $command -ErrorAction SilentlyContinue)) { return $null }
    # Java imprime sua versao em stderr, inclusive quando tem sucesso.
    $previousPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $output = & $command @arguments 2>&1
        $exitCode = $LASTEXITCODE
        if ($exitCode -ne 0) { return $null }
        return ($output | ForEach-Object { $_.ToString() }) -join "`n"
    } catch { return $null }
    finally { $ErrorActionPreference = $previousPreference }
}

foreach ($tool in @(
    @{ Name = 'Java'; Command = 'java'; Args = @('-version'); Pattern = 'version "(\d+)(?:\.[^"]*)?"'; Major = $expectedJava },
    @{ Name = 'JDK (javac)'; Command = 'javac'; Args = @('-version'); Pattern = 'javac (\d+)'; Major = $expectedJava },
    @{ Name = 'Node.js'; Command = 'node'; Args = @('--version'); Pattern = '^v(\d+)'; Major = $expectedNode }
)) {
    $output = Get-ToolOutput $tool.Command $tool.Args
    if (-not $output) {
        Add-Result $tool.Name 'FALTA' 'Comando ausente do PATH ou falhou.'
    } elseif ($output -match $tool.Pattern) {
        $major = $Matches[1]
        if ($tool.Name -eq 'Node.js') {
            if ([int]$major -ge [int]$tool.Major) { Add-Result $tool.Name 'OK' "Versao principal $major (minimo $($tool.Major))." }
            else { Add-Result $tool.Name 'AJUSTAR' "Encontrada $major; necessario $($tool.Major) ou superior." }
        } elseif ($major -eq $tool.Major) { Add-Result $tool.Name 'OK' "Versao principal $major." }
        else { Add-Result $tool.Name 'AJUSTAR' "Encontrada $major; projeto indica $($tool.Major)." }
    } else { Add-Result $tool.Name 'AJUSTAR' 'Nao foi possivel identificar a versao.' }
}

foreach ($tool in @(
    @{ Name = 'Git'; Command = 'git'; Args = @('--version') },
    @{ Name = 'npm'; Command = 'npm.cmd'; Args = @('--version') },
    @{ Name = 'Maven'; Command = 'mvn.cmd'; Args = @('-version') },
    @{ Name = 'Docker CLI'; Command = 'docker'; Args = @('--version') },
    @{ Name = 'Docker Compose'; Command = 'docker'; Args = @('compose', 'version') }
)) {
    $output = Get-ToolOutput $tool.Command $tool.Args
    if (-not $output) { Add-Result $tool.Name 'FALTA' 'Comando ausente do PATH ou falhou.'; continue }
    Add-Result $tool.Name 'OK' (($output -split "`r?`n")[0])
    if ($tool.Name -eq 'Maven') {
        if ($output -match 'Java version: (\d+)') {
            if ($Matches[1] -eq $expectedJava) { Add-Result 'Java do Maven' 'OK' "Usa Java $expectedJava." }
            else { Add-Result 'Java do Maven' 'AJUSTAR' "Maven deve usar Java $expectedJava; verifique JAVA_HOME." }
        } else { Add-Result 'Java do Maven' 'AJUSTAR' 'Nao foi possivel identificar o Java usado pelo Maven.' }
    }
}

$engine = Get-ToolOutput 'docker' @('info', '--format', '{{.ServerVersion}}')
if ($engine) { Add-Result 'Docker Engine' 'OK' $engine.Trim() }
else { Add-Result 'Docker Engine' 'FALTA' 'Servidor indisponivel; abra o Docker Desktop (fluxo Compose).' }

$results | Format-Table -AutoSize -Wrap
Write-Host 'Java deve corresponder a backend/pom.xml; Node deve ser igual ou superior a web/.nvmrc.'
Write-Host 'Demais ferramentas: versao informada, sem versao obrigatoria declarada pelo projeto.'
Write-Host 'Docker e necessario para o fluxo Compose; PostgreSQL local e uma alternativa.'
Write-Host 'Esta verificacao nao inicia o banco, nao instala dependencias e nao testa a aplicacao.'
if ($results | Where-Object { $_.Estado -ne 'OK' }) { exit 1 }
exit 0
