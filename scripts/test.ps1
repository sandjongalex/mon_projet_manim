param([switch]$Integration, [switch]$Network, [switch]$Render, [switch]$Quality, [switch]$All, [switch]$JavaScript, [switch]$FullRender)
$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    if ($FullRender -and -not ($JavaScript -or $All)) { throw 'FullRender requires JavaScript or All.' }
    if (-not $JavaScript -or $All -or $Integration -or $Network) {
    $markers = if ($All) { 'unit or integration or e2e or network or render' } else {
        $include = @('unit')
        if ($Integration) { $include += 'integration' }
        if ($Network) { $include += 'network' }
        if ($Render) { $include += 'render' }
        $expr = '(' + ($include -join ' or ') + ')'
        if (-not $Network) { $expr += ' and not network' }
        if (-not $Render) { $expr += ' and not render' }
        $expr
    }
    & uv lock --check --no-python-downloads
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & uv run --no-sync pytest -ra -m $markers
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    if ($Quality -or $All) {
        & uv run --no-sync ruff check .
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
        & uv run --no-sync ruff format --check .
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
        & uv run --no-sync mypy engine
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }
    }
    if ($JavaScript -or $All) {
        Push-Location (Join-Path $PSScriptRoot '..\remotion_engine')
        try {
            foreach ($task in @('typecheck','lint','format:check','test')) {
                & npm.cmd run $task
                if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
            }
            if ($Render -or $All -or $FullRender) {
                if ($FullRender) { & npm.cmd run render:smoke -- --full }
                else { & npm.cmd run render:smoke }
                if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
            }
        } finally { Pop-Location }
    }
    Write-Host 'PASS: selected checks.'
    exit 0
} catch { Write-Host "FAIL: $_"; exit 1 } finally { Pop-Location }
