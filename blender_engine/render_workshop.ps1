param(
    [ValidateSet("draft", "fast", "quality")]
    [string]$Profile = "draft",
    [switch]$Benchmark
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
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
    $dir = Join-Path $root "build/ds3231_3d/$Profile"
    $step = if ($Profile -eq "draft") { 2 } else { 1 }
    # Validate the entire sequence and write an explicit ordered concat list.
    # Draft renders odd-numbered source frames, then repeats each at 30 FPS.
    $list = Join-Path $dir "frames.txt"
    $lines = for ($i = 1; $i -le 1350; $i += $step) {
        $name = "frame_{0:D4}.png" -f $i
        $path = Join-Path $dir $name
        if (-not (Test-Path $path) -or (Get-Item $path).Length -eq 0) { throw "Image absente : $name" }
        "file '$name'"
        if ($step -eq 2) { "file '$name'" }
    }
    $lines | Set-Content -Path $list -Encoding ascii
    $video = Join-Path $dir "workshop.mp4"
    & ffmpeg -y -r 30 -f concat -safe 1 -i $list -an -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -r 30 -frames:v 1350 $video
    if ($LASTEXITCODE -ne 0) { throw "FFmpeg a échoué." }
    New-Item -ItemType Directory -Force remotion_engine/public/pilot | Out-Null
    Copy-Item $video remotion_engine/public/pilot/workshop.mp4 -Force
    Push-Location remotion_engine
    try {
        npm run render:workshop
        if ($LASTEXITCODE -ne 0) { throw "Remotion a échoué." }
    } finally { Pop-Location }
} finally { Pop-Location }
