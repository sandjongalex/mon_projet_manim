# P01.01 — Environment audit
Date: 2026-12-07. Status: VALIDATED (audit initial; historique ci-dessous).

## Remote evidence
GitHub connector get_repo and GET /git/trees/main?recursive=1 succeeded. Public repository sandjongalex/mon_projet_manim; main; read/write permissions; tree SHA 1f865ce645e62416fe3330f4359d308d61cc5abd; only .gitignore. No PROGRESS.md, package.json or Python manifest in remote tree. No GitHub write, merge or push performed, per read-only audit requirement. Three deliverables are supplied outside repository.

## Local evidence (initial historical snapshot)
Windows PC unavailable. Windows version, CPU, RAM, GPU, disk, PowerShell, Git worktree, local changes, remote configuration, Python, uv, Node, npm, FFmpeg/FFprobe, fonts, browser, LaTeX, Manim, Edge-TTS, React, TypeScript and Remotion: NOT_RUN. No local missing package can be confirmed. No software installed. PowerShell executable absent in delivery sandbox (not evidence about PC). Script syntax and all runtime tests remain NOT_RUN.

## Run locally
Copy scripts/ and docs/ into the local repository without replacing existing user files. From repository root in PowerShell:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\doctor.ps1 -SelfTest
$LASTEXITCODE
```

Process-scoped execution policy only. Optional voice test after confirming terms and connectivity: add `-TestVoice`. Review output before sharing; local paths can reveal account names. No API credentials needed. The script suppresses remote URLs and redacts common GitHub token patterns; do not share unrelated credentials.

Codes: 0 Windows/Git/repository checks satisfied; 1 mandatory check failed; 2 internal script failure. Python/Node and audiovisual tools are reported but not mandatory for the initial diagnostic. A 0 is not production readiness. PASS on command discovery or declared codec does not establish working full-resolution rendering. Optional test failures require review before later phases. Missing tool means MISSING when actually checked; remote unknown remains NOT_RUN.

## Test plan
- Detection of Git, Python, Node, FFmpeg, FFprobe; syntax parser; missing command and space path with -SelfTest: NOT_RUN until local execution.
- Synthetic H.264/AAC MP4 and FFprobe stream metadata; Manim simple square; optional French voice and WordBoundary: NOT_RUN until local execution. Alpha video, full 1080x1920 rendering, audio loudness, Remotion render and browser compatibility require dedicated later tests. No implicit browser/package install.
- Temporary files only in OS temp directory; cleanup at exit. No application engines created. Script has not been executed on PowerShell, and requires local review/testing.

## Corrective plan (not executed)
1. Check Windows support, x64, free disk and memory. Practical targets 16 GB RAM, 30 GB free, not hard minimums. Resolve Windows Store Python aliases or competing PATH entries manually. Use a short project path if long path problems occur; preserve Git state.
2. Install missing Git, Python and uv only after audit review. Use official Windows installers. Reopen terminal and repeat checks. Set up isolated Python environment and lock dependencies in later phase.
3. Install supported Node LTS and matching npm. Choose exact Remotion release, peer React and TypeScript versions together and lock via npm. Install browser via documented Remotion mechanism only in later phase.
4. Select FFmpeg build with required encoders/decoders, validate synthetic outputs and transparency roundtrip; verify fonts. LaTeX optional for classical text. Investigate actual errors before changing PATH or installing build tools.
5. Confirm commercial rights for Remotion, voice service and each media asset. Edge-TTS remote endpoint has no availability guarantee; consider licensed Azure Speech alternative if necessary.

## Acceptance
Remote scope and inventory documented; script and matrix delivered. Local versions, missing tools, compatibility and tests pending. No destructive or installation action. Next P01.02 is not started; proceed only after local validation.

## Actualisation après audit local et P01.03
Windows 11 Pro x64, Intel i5-1035G1, 8 Go RAM, Intel UHD, 8,13 Gio disponibles au dernier audit initial. PowerShell 5.1, Git 2.50.1, Python 3.12.6, uv 0.11.21, Node 26.14.0, npm 11.2.0, FFmpeg/FFprobe 9.1, Chrome et MiKTeX détectés. Syntaxe doctor, commande absente et chemins avec espaces testés. Le statut NOT_RUN ci-dessus décrit uniquement la livraison initiale.

## Validation Windows — 7 décembre 2026
Python 3.12.6, uv : résolution de 78 paquets; synchronisation verrouillée confirmée par bootstrap corrigé. Tests rapides : 5 réussis; intégration : 10 réussis; rendu Manim Cairo : 6 réussis (dont les 5 tests unitaires). Ruff lint et formatage : réussis (28 fichiers); mypy : aucun problème dans 9 fichiers. Correction du formatage et du scope pytest-asyncio appliquée. Avertissement audioop de Pydub non bloquant sous Python 3.12. Verrou réel publié : commit 4caac649dd63cacb0ca1b00a6f516985ab36c153. Manim 0.22.1, Edge-TTS 7.4.2, Pydantic 2.14.4, jsonschema 4.26.0, HTTPX 0.29.0, Pillow 13.0.0, python-dotenv 1.2.4, Typer 0.29.3, Rich 15.0.0, pytest 9.2.0, pytest-cov 7.1.0, pytest-asyncio 1.5.0, Ruff 0.17.6, mypy 2.4.1, Packaging 26.4 (versions lues dans uv.lock).
Réserves : voix et WordBoundary réseau non testés; idempotence de bootstrap sur deux exécutions réussies, contrôle exhaustif des exclusions et reproduction sur clone neuf non démontrés. Rendu 1080x1920 et alpha non validés. Ressources disque/RAM à surveiller. Aucun moteur métier développé.
