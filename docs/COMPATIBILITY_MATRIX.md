# P01.01 — Compatibility matrix
Historical candidate matrix below; see the dated validation update at the end for actual locked versions and tests.

| Tool | Candidate / requirement | Validation |
|---|---|---|
| Windows | Supported Windows x64 | OS, architecture, disk, RAM |
| PowerShell | Windows PowerShell 5.1 or 7 | Parse and run doctor |
| Git | Supported Git for Windows | Worktree, remote, EOL |
| Python | 3.12 x64 candidate; Manim 0.22.1 requires >=3.11 | Interpreter, pip, dependency wheels |
| uv | Supported stable release | uv --version |
| Node.js | 24 LTS candidate | Node/npm, package engines |
| npm | Bundled compatible release | npm --version |
| FFmpeg / FFprobe | Matching supported build | H.264/AAC, PCM WAV, PNG, MOV, WebM, ProRes alpha, VP9 alpha, loudnorm |
| Manim CE | 0.22.1 candidate | Cairo/Pango dependencies, square render |
| Edge-TTS | Compatible stable version to lock later | French audio and WordBoundary, network |
| Remotion | Stable release to select and lock | Node engines, renderer and browser |
| React / TypeScript | Versions matching selected Remotion peer requirements | npm dependency resolution and build |
| Browser | Remotion-supported Chrome Headless Shell | Actual executable and render test |
| Fonts | Segoe UI/Arial or redistributable alternatives, accents | Local font enumeration and text render |
| LaTeX | Optional | Only needed for TeX scenes |

Manim 0.22.1 PyPI metadata confirms Python >=3.11 and MIT. Node 24 LTS is a candidate, not a tested combination. Remotion docs list Node >=16 but use supported LTS rather than obsolete minimum; confirm chosen release package engines. No exact React/TS/Remotion versions selected yet. Browser may be downloaded by Remotion later, not by audit.

## External media and legal risks
| Service | Capability | Prerequisite |
|---|---|---|
| Pexels | Photos and videos | API key, API rules |
| Unsplash | Photos via public API | Developer app/access key; API attribution, hotlink and download tracking rules |
| Pixabay | Images and videos | API key and content/API terms |
| Wikimedia Commons | Images, audio, video | Public API, descriptive User-Agent, file-specific license and attribution |

No credentials or media downloaded. Network access from PC unknown. Remotion offers free commercial use for eligible individuals/small companies; verify actual organization and selected version terms, not assumed eligible. Edge-TTS library access to Microsoft's online service is not proof of commercial voice-output rights; confirm applicable service terms before commercial production. Internet required, endpoint can change. FFmpeg distribution licensing depends on build and codecs; review when distributing binaries. Check font redistribution permissions.

## References consulted 2026-12-07
- https://pypi.org/project/manim/0.22.1/
- https://docs.manim.community/en/stable/installation/windows.html
- https://docs.astral.sh/uv/getting-started/installation/
- https://nodejs.org/en/about/previous-releases
- https://www.remotion.dev/docs/
- https://www.remotion.dev/docs/options/browser-executable
- https://www.remotion.dev/docs/license/pricing
- https://github.com/rany2/edge-tts
- https://github.com/rany2/edge-tts/blob/master/src/edge_tts/communicate.py
- https://www.microsoft.com/en/servicesagreement
- https://www.pexels.com/api/documentation/
- https://unsplash.com/documentation
- https://pixabay.com/api/docs/
- https://commons.wikimedia.org/wiki/Commons:API

## Validation Windows — 7 décembre 2026
Python 3.12.6, uv : résolution de 78 paquets; synchronisation verrouillée confirmée par bootstrap corrigé. Tests rapides : 5 réussis; intégration : 10 réussis; rendu Manim Cairo : 6 réussis (dont les 5 tests unitaires). Ruff lint et formatage : réussis (28 fichiers); mypy : aucun problème dans 9 fichiers. Correction du formatage et du scope pytest-asyncio appliquée. Avertissement audioop de Pydub non bloquant sous Python 3.12. Verrou réel publié : commit 4caac649dd63cacb0ca1b00a6f516985ab36c153. Manim 0.22.1, Edge-TTS 7.4.2, Pydantic 2.14.4, jsonschema 4.26.0, HTTPX 0.29.0, Pillow 13.0.0, python-dotenv 1.2.4, Typer 0.29.3, Rich 15.0.0, pytest 9.2.0, pytest-cov 7.1.0, pytest-asyncio 1.5.0, Ruff 0.17.6, mypy 2.4.1, Packaging 26.4 (versions lues dans uv.lock).
Réserves : voix et WordBoundary réseau non testés; idempotence de bootstrap sur deux exécutions réussies, contrôle exhaustif des exclusions et reproduction sur clone neuf non démontrés. Rendu 1080x1920 et alpha non validés. Ressources disque/RAM à surveiller. Aucun moteur métier développé.

## Validation Windows — 9 décembre 2026 (P01.04)
Node 26.14.0, npm 12.2.3, Remotion 4.0.549 aligné, esbuild 0.28.1 autorisé explicitement dans allowScripts. Verrou npm publié dans 31add84fd7a457bdb8c3ac37d6ad3139cc46ee1b. npm install et npm ci réussis initialement en 4.0.548; audit initial : six alertes élevées liées à ws, corrigées par la mise à jour coordonnée vers 4.0.549 (audit utilisateur : 0 vulnérabilité). TypeScript, ESLint, Prettier et Vitest (2/2) réussis avant cette mise à jour; nouvelle exécution non attestée. ESLint 9 obsolète, migration à traiter séparément.
Rendus Windows réels à 360x640 et 1080x1920, 30 FPS, 150 images, 5 s, H.264 et AAC LC 48 kHz stéréo, audio 5,013 s. PNG alpha validé par pixels dans les deux rendus. Tailles MP4 : 313224 et 427470 octets. Chromium Headless Shell 158.0.8127.2 téléchargé. Échec ENOBUFS initial en pleine résolution corrigé par tampon RGB dimensionné et contrôle de longueur (commit e97c4b2cc4a9b2fe35aa3410b32a282df03ea1f8); nouveau rendu Full HD PASS confirmé par journal utilisateur. Les médias générés ne sont pas versionnés.
Restent à attester : npm ci sur verrou final, contrôles qualité après correctif, Studio interactif, bootstrap idempotent, intégration des scripts PowerShell communs, chemins avec espaces, régression Python. Alpha vidéo exploratoire reporté à P05.06/P07.04. Licence à confirmer avant exploitation commerciale. Statut WAITING_LOCAL_VALIDATION; P01.05 non validée.

## Clôture technique P01.04 — 9 décembre 2026
Preuves locales utilisateur : npm ci final, typecheck, lint, format et Vitest 2/2 PASS; audit npm 0; bootstrap Node répété, hash du verrou identique; régression Python 10 PASS, 2 désélectionnés, Ruff et mypy PASS. Syntaxe des quatre scripts PASS; test.ps1 -JavaScript PASS; doctor corrigé : code de sortie 0 communiqué (journal complet final non fourni); bootstrap.ps1 -Mode Full : trois confirmations PASS. Studio : lecture de l'animation et son confirmée par utilisateur. Jonction Windows temporaire avec espaces : test.ps1 -JavaScript -Render PASS, exit 0, 360x640, 30 fps, 150 images, H.264/AAC 48 kHz stéréo, vidéo 5 s/audio 5,013 s, PNG alpha PASS, 313224 octets. Vitest et chemin de sortie résolus vers la racine réelle : test d'accès par jonction réussi, installation physique sous chemin avec espaces non démontrée. Manim et FFmpeg ont réellement rendu dans des dossiers temporaires avec espaces. Full HD déjà validé. Aucun moteur métier ajouté.
Licence Remotion v4.0.549 consultée le 09/12/2026 : https://github.com/remotion-dev/remotion/blob/v4.0.549/LICENSE.md ; gratuit pour particulier ou entreprise admissible jusqu'à 3 employés, y compris création commerciale de vidéos; effectif/éligibilité ALEXTECH à confirmer avant usage commercial; ne pas redistribuer une dérivée de Remotion en violation de la licence. Voix Edge-TTS commerciale à vérifier séparément. Alpha vidéo exploratoire reporté; ESLint 9 obsolète; ressources limitées. Node 24 et Linux non testés. Les exclusions Git et absence de secrets doivent être revérifiées en P01.05; état Git local final non attesté, fichiers non suivis précédemment signalés. Statut technique VALIDATED avec réserves explicites, P01.05 peut commencer (PENDING).
