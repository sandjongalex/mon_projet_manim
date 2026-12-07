$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
    foreach ($file in @('pyproject.toml', '.python-version', 'uv.lock')) {
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing $file. Generate uv.lock with uv lock before bootstrap." }
    }
    if (-not (Get-Command uv -ErrorAction SilentlyContinue)) { throw 'Install uv manually: https://docs.astral.sh/uv/getting-started/installation/' }
    $ffmpeg = if ($env:ALEXTECH_FFMPEG_PATH) { $env:ALEXTECH_FFMPEG_PATH } else { 'ffmpeg' }
    $ffprobe = if ($env:ALEXTECH_FFPROBE_PATH) { $env:ALEXTECH_FFPROBE_PATH } else { 'ffprobe' }
    foreach ($tool in @($ffmpeg, $ffprobe)) {
        if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw 'Install FFmpeg/FFprobe manually: https://ffmpeg.org/download.html' }
        $versionOutput = & $tool -version
        $toolExitCode = $LASTEXITCODE
        $versionOutput | Select-Object -First 1
        if ($toolExitCode -ne 0) { throw "Failed: $tool (exit code $toolExitCode)" }
    }
    & uv lock --check --no-python-downloads
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & uv sync --locked --no-python-downloads --inexact
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & uv run --no-sync python -c "import sys; assert sys.version_info[:2] == (3,12); assert sys.prefix != sys.base_prefix; print(sys.executable)"
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & uv run --no-sync manim --version
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host 'PASS: locked Python environment synchronized.'
    exit 0
} catch { Write-Host "FAIL: $_"; exit 1 } finally { Pop-Location }
