param([ValidateSet('Quick','Full')][string]$Mode='Quick',[switch]$Network)
$ErrorActionPreference='Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    foreach($tool in @('uv','node','npm.cmd','ffmpeg','ffprobe')){
        if(-not (Get-Command $tool -ErrorAction SilentlyContinue)){Write-Host "MISSING: $tool";exit 2}
    }
    if(-not (Test-Path .venv) -or -not (Test-Path remotion_engine/node_modules)){exit 2}
    foreach($file in Get-ChildItem -LiteralPath scripts -Filter *.ps1){
        $tokens=$null;$errors=$null
        [void][System.Management.Automation.Language.Parser]::ParseFile($file.FullName,[ref]$tokens,[ref]$errors)
        if($errors.Count){$errors;exit 1}
    }
    & uv lock --check --no-python-downloads
    if($LASTEXITCODE){exit 1}
    & uv run --no-sync ruff check .
    if($LASTEXITCODE){exit 1}
    & uv run --no-sync ruff format --check .
    if($LASTEXITCODE){exit 1}
    & uv run --no-sync mypy engine
    if($LASTEXITCODE){exit 1}
    $markers=if($Mode -eq 'Full'){'not network'}else{'not network and not render and not e2e'}
    & uv run --no-sync pytest -ra -m $markers
    if($LASTEXITCODE){exit 1}
    Push-Location remotion_engine
    try {
        foreach($task in @('typecheck','lint','format:check','test')){
            & npm.cmd run $task
            if($LASTEXITCODE){exit 1}
        }
        if($Mode -eq 'Full'){
            & npm.cmd run render:smoke
            if($LASTEXITCODE){exit 1}
        }
    } finally {Pop-Location}
    if($Network){
        & uv run --no-sync pytest -ra -m network
        if($LASTEXITCODE){exit 1}
    }else{Write-Host 'NOT_RUN: optional network test'}
    Write-Host "PASS: phase 1 $Mode"
    exit 0
} catch {Write-Host "FAIL: $_";exit 2} finally {Pop-Location}
