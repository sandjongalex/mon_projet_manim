param(
    [ValidateSet("draft", "fast", "quality")]
    [string]$Profile = "draft",
    [switch]$Benchmark,
    [switch]$SkipBlender
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
    if ($Benchmark -and $SkipBlender) { throw "Options incompatibles." }
    if (-not $SkipBlender) {
    $blender = Get-Command blender -ErrorAction SilentlyContinue
    if ($blender) {
        $exe = $blender.Source
    } else {
        $exe = Get-ChildItem "C:\Program Files\Blender Foundation" -Filter blender.exe -Recurse |
            Select-Object -First 1 -ExpandProperty FullName
    }
    if (-not $exe) { throw "Blender introuvable." }
    $mode = if ($Benchmark) { "benchmark" } else { "render" }
    & $exe --background --python-exit-code 1 --python blender_engine/ds3231_workshop.py -- --mode $mode --profile $Profile
    if ($LASTEXITCODE -ne 0) { throw "Blender a échoué." }
    if ($Benchmark) { return }
    }
    $dir = Join-Path $root "build/ds3231_3d/$Profile"
    $video = Join-Path $dir "workshop.mp4"
    & python blender_engine/encode_workshop.py --profile $Profile --directory $dir
    if ($LASTEXITCODE -ne 0) { throw "Conversion FFmpeg ou validation vidéo échouée." }
    New-Item -ItemType Directory -Force remotion_engine/public/pilot | Out-Null
    Copy-Item $video remotion_engine/public/pilot/workshop.mp4 -Force
    Push-Location remotion_engine
    try {
        npm run render:workshop
        if ($LASTEXITCODE -ne 0) { throw "Remotion a échoué." }
    } finally { Pop-Location }
} finally { Pop-Location }
