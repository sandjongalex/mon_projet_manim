$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..\remotion_engine')
try {
    foreach ($tool in @('node', 'npm.cmd')) { if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "Missing $tool. Install Node.js manually: https://nodejs.org/" } }
    $version = & node --version
    if ($LASTEXITCODE -ne 0 -or $version -notmatch '^v(24|26)\.') { throw "Unsupported Node version: $version" }
    & npm.cmd --version
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    foreach ($file in @('package.json', 'package-lock.json')) { if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file. Generate with npm install first." } }
    & npm.cmd ci
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & npm.cmd ls remotion '@remotion/cli' '@remotion/renderer' '@remotion/bundler' '@remotion/media'
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & npm.cmd run typecheck
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host 'PASS: locked Remotion environment synchronized.'
    exit 0
} catch { Write-Host "FAIL: $_"; exit 1 } finally { Pop-Location }
