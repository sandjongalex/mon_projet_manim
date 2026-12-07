param([switch]$Integration, [switch]$Network, [switch]$Render, [switch]$Quality, [switch]$All)
$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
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
    exit 0
} catch { Write-Host "FAIL: $_"; exit 1 } finally { Pop-Location }
