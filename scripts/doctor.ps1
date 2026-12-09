# Compatible Windows PowerShell 5.1 / PowerShell 7. No installations.
[CmdletBinding()]
param([switch]$TestVoice, [switch]$SelfTest)
$ErrorActionPreference = 'Stop'
$script:failed = $false
function Report($state,$name,$detail='') { Write-Host "[$state] $name $detail" }
function Safe([string]$s) { $s -replace '(?i)(https?://)[^\s/]+@','$1[REDACTED]@' -replace '(?i)https?://\S+','[URL REDACTED]' -replace '(?i)(gh[pousr]_[A-Za-z0-9_]+|github_pat_[A-Za-z0-9_]+)','[REDACTED]' }
function Probe([string]$name,[string[]]$arguments,[switch]$Required,[switch]$Quiet) {
    $cmd = Get-Command $name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $cmd) { Report MISSING $name; if($Required){$script:failed=$true}; return $null }
    if ($cmd.Source -like '*WindowsApps*' -and $name -eq 'python') { Report WARNING $name 'Windows Store alias; verify real interpreter'; if($Required){$script:failed=$true}; return $null }
    try {
        $old=$ErrorActionPreference; $ErrorActionPreference='Continue'
        try { $out = & $cmd.Source @arguments 2>&1 | ForEach-Object { "$_" }; $rc=$LASTEXITCODE } finally { $ErrorActionPreference=$old }
        if($rc -ne 0){Report FAIL "$name $($arguments -join ' ')" "exit=$rc"; if(-not $Quiet){$out | ForEach-Object {Write-Host (Safe $_)}}; if($Required){$script:failed=$true}; return $null}
        Report PASS "$name $($arguments -join ' ')"
        if(-not $Quiet){$out | ForEach-Object {Write-Host (Safe $_)}}
        return ($out -join "`n")
    } catch {Report FAIL $name (Safe $_.Exception.Message); if($Required){$script:failed=$true}; return $null}
}
$tmp=$null
try {
    if($env:OS -ne 'Windows_NT'){Report FAIL Windows 'Windows required'; exit 1}
    $root=Split-Path -Parent $PSScriptRoot
    Report PASS PowerShell $PSVersionTable.PSVersion
    $tokens=$null; $errors=$null
    [void][System.Management.Automation.Language.Parser]::ParseFile($PSCommandPath,[ref]$tokens,[ref]$errors)
    if($errors.Count){Report FAIL 'Script syntax'; exit 2}; Report PASS 'Script syntax'
    try {
        Get-CimInstance Win32_OperatingSystem | ForEach-Object {Report PASS OS "$($_.Caption) $($_.Version) $($_.OSArchitecture) RAM total/free KiB: $($_.TotalVisibleMemorySize)/$($_.FreePhysicalMemory)"}
        Get-CimInstance Win32_Processor | ForEach-Object {Report PASS CPU "$($_.Name) cores=$($_.NumberOfCores) logical=$($_.NumberOfLogicalProcessors)"}
        Get-CimInstance Win32_VideoController | ForEach-Object {Report PASS GPU $_.Name}
        Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | ForEach-Object {Report PASS Disk "$($_.DeviceID) free GiB=$([math]::Round($_.FreeSpace/1GB,2))"}
    } catch {Report WARNING Hardware (Safe $_.Exception.Message)}
    Report PASS 'Working directory' (Get-Location).Path
    $null=Probe git @('--version') -Required
    $repo=Probe git @('-C',$root,'rev-parse','--is-inside-work-tree') -Required
    if($repo -eq 'true'){
        $null=Probe git @('-C',$root,'branch','--show-current')
        $status=Probe git @('-C',$root,'status','--porcelain') -Quiet
        if($status){Report WARNING 'Local changes' 'Present (paths withheld)'} else {Report PASS 'Local changes' 'None reported; see status check above'}
        $remote=Probe git @('-C',$root,'remote') -Quiet
        if($remote){Report PASS 'Remote' 'Configured; URLs withheld'} else {Report WARNING 'Remote' 'None reported'}
        $null=Probe git @('-C',$root,'config','--get','core.autocrlf')
        $null=Probe git @('-C',$root,'config','--get','core.longpaths')
    }
    foreach($n in @('python','py','uv','node','npm','ffmpeg','ffprobe')) { $paths=@(Get-Command $n -All -CommandType Application -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source -Unique); if($paths.Count -gt 1){Report WARNING "$n PATH" 'Multiple executables'}; foreach($p in $paths){Write-Host (Safe $p)} }
    $py=Probe python @('--version'); $null=Probe py @('--list'); $null=Probe uv @('--version')
    if($py){$null=Probe python @('-m','pip','--version'); $null=Probe python @('-m','pip','list'); $null=Probe python @('-m','pip','check'); $null=Probe python @('-c','import sys; print(sys.executable); print(sys.prefix != sys.base_prefix)'); if($py -match 'Python (\d+)\.(\d+)' -and ([int]$Matches[1] -eq 3 -and [int]$Matches[2] -lt 11)){Report WARNING Python 'Below Manim 0.22.1 requirement'}}
    Report PASS 'Local .venv exists' (Test-Path (Join-Path $root '.venv'))
    $node=Probe node @('--version') -Required; $null=Probe npm.cmd @('--version') -Required
    $tmp=Join-Path ([IO.Path]::GetTempPath()) ('Alex Tech Doctor '+[guid]::NewGuid()); [void](New-Item -ItemType Directory -Path $tmp)
    $jsRoot=Join-Path $root 'remotion_engine'
    $jsonProbe=Join-Path $tmp 'inspect-package.cjs'
    @'
const fs = require('node:fs');
const j = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (typeof j.version !== 'string') process.exit(1);
if (process.argv[3] === 'package-lock.json' &&
    (!Number.isInteger(j.lockfileVersion) || !j.packages || !j.packages[''])) process.exit(1);
console.log(j.version);
'@ | Set-Content -LiteralPath $jsonProbe -Encoding ASCII
    if($node -and $node -notmatch '^v(24|26)\.'){Report FAIL Node 'Unsupported major';$script:failed=$true}
    foreach($f in @('package.json','package-lock.json','node_modules/react/package.json','node_modules/typescript/package.json','node_modules/remotion/package.json','node_modules/@remotion/renderer/package.json')){
        $p=Join-Path $jsRoot $f
        if(-not (Test-Path -LiteralPath $p -PathType Leaf)){Report MISSING $f;$script:failed=$true;continue}
        if($node){
            # npm lockfiles contain an empty root key unsupported by Windows PowerShell 5.1 JSON conversion.
            $version=Probe node @($jsonProbe,$p,$f) -Required
            if($null -ne $version){Report PASS $f $version}
        }else{Report NOT_RUN $f 'Node unavailable'}
    }
    if($node -and (Test-Path (Join-Path $jsRoot 'node_modules'))){
        Push-Location $jsRoot
        try { $null=Probe npm.cmd @('ls','--json','--depth=0','remotion','@remotion/cli','@remotion/renderer','@remotion/bundler','@remotion/media') -Required }
        finally { Pop-Location }
    }
    foreach($base in @($env:ProgramFiles,${env:ProgramFiles(x86)},$env:LOCALAPPDATA)){if($base){foreach($rel in @('Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe')){if(Test-Path (Join-Path $base $rel)){Report PASS Browser $rel}}}}
    $shell=Join-Path $jsRoot 'node_modules/.remotion'; if(Test-Path $shell){Report WARNING 'Remotion browser cache' 'Present; executable compatibility not tested'}
    Report NOT_RUN 'Remotion render' 'Run test.ps1 -JavaScript -Render explicitly; no browser download in doctor'
    $null=Probe latex @('--version')
    try {Add-Type -AssemblyName System.Drawing; $fonts=New-Object System.Drawing.Text.InstalledFontCollection; Report PASS Fonts (($fonts.Families | Select-Object -ExpandProperty Name) -join ', '); $fonts.Dispose()} catch {Report WARNING Fonts 'Enumeration unavailable'}
    if($SelfTest){$null=Probe ('missing-doctor-'+[guid]::NewGuid()) @('--version'); if($script:failed){Report WARNING SelfTest 'Required check already failed'}; $p=Join-Path $tmp 'space test.txt'; Set-Content -LiteralPath $p -Value 'ok'; if((Get-Content -LiteralPath $p) -eq 'ok'){Report PASS 'Space path test'}else{Report FAIL 'Space path test';$script:failed=$true}}
    $ff=Probe ffmpeg @('-version'); $fp=Probe ffprobe @('-version')
    if($ff){foreach($a in @('-encoders','-decoders','-pix_fmts','-formats','-filters')){$v=Probe ffmpeg @('-hide_banner',$a) -Quiet; if($v){foreach($term in @('libx264','h264','aac','pcm_s16le','png','mov','webm','prores_ks','libvpx-vp9','yuva420p','yuva444p10le','loudnorm','aresample')){if($v -match [regex]::Escape($term)){Report PASS "Declared $a" $term}}}}
        if($fp){$media=Join-Path $tmp 'sample test.mp4';$r=Probe ffmpeg @('-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=blue:s=160x240:r=30','-f','lavfi','-i','sine=frequency=440:sample_rate=48000','-t','1','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac',$media);if(Test-Path $media){$null=Probe ffprobe @('-v','error','-show_entries','stream=codec_name,width,height','-of','json',$media)}else{Report FAIL 'Synthetic media' 'No output'}}
    }else{Report NOT_RUN 'FFmpeg synthetic test'}
    if($py){$m=Probe python @('-m','manim','--version'); if($m){$scene=Join-Path $tmp 'scene.py'; @'
from manim import Scene, Square, Create
class DoctorScene(Scene):
    def construct(self):
        self.play(Create(Square()), run_time=0.3)
'@ | Set-Content -LiteralPath $scene -Encoding ASCII
        $null=Probe python @('-m','manim','-ql','--disable_caching','--media_dir',$tmp,$scene,'DoctorScene')
    }else{Report NOT_RUN 'Manim render'}
    $edgeProbe=Join-Path $tmp 'inspect-edge.py'
    @'
import edge_tts
from importlib.metadata import version
assert callable(edge_tts.Communicate.stream)
print(version('edge-tts'))
'@ | Set-Content -LiteralPath $edgeProbe -Encoding ASCII
    $edge=Probe python @($edgeProbe) -Required
    if($edge -and $TestVoice){$voice=Join-Path $tmp 'voice.py'; @'
import asyncio, sys, edge_tts
async def main():
    words=0
    with open(sys.argv[1], 'wb') as f:
        async for c in edge_tts.Communicate('Bonjour, test audio.', 'fr-FR-DeniseNeural', boundary='WordBoundary').stream():
            if c['type']=='audio': f.write(c['data'])
            if c['type']=='WordBoundary': words+=1
    assert words and __import__('os').path.getsize(sys.argv[1])
    print('WordBoundary:', words)
asyncio.run(asyncio.wait_for(main(), timeout=30))
'@ | Set-Content -LiteralPath $voice -Encoding ASCII
        $null=Probe python @($voice,(Join-Path $tmp 'voice.mp3'))
    }else{Report NOT_RUN 'Edge-TTS voice / WordBoundary' 'Use -TestVoice only if service terms permit'}
    }else{Report NOT_RUN 'Python application tests'}
    if($script:failed){Report FAIL 'Doctor summary';exit 1}; Report PASS 'Doctor summary'; exit 0
} catch {Report FAIL 'Internal audit error' (Safe $_.Exception.Message); exit 2}
finally {if($tmp -and (Test-Path -LiteralPath $tmp)){Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue}}
