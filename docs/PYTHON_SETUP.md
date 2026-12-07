# P01.03 — Configuration Python (publiée)

Date : 2026-12-07. Python 3.12.x (3.12.6 detecte sous Windows), uv, environnement .venv existant. Le terminal Linux dispose de Python 3.13.5 et uv 0.10.0; la tentative uv lock avec Python 3.12 echoue faute d'interpreteur, puis le telechargement echoue sur DNS. Aucun uv.lock fictif. Cette limitation initiale a été résolue sur Windows; uv.lock réel est désormais versionné.

## Windows
Liberer de l'espace (30 Gio libres conseilles; 8,13 Gio lors de l'audit). Verifier git status, recuperer main sans divergence. Les fichiers sont désormais présents dans main; aucune extraction d'archive nécessaire. Installer uv ou FFmpeg seulement si absents, via https://docs.astral.sh/uv/getting-started/installation/ et https://ffmpeg.org/download.html. Ne pas modifier le PATH automatiquement.

```powershell
uv lock --check
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\bootstrap.ps1
uv run --no-sync python --version
uv run --no-sync manim --version
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\test.ps1 -Integration -Quality
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\test.ps1 -Render
```

Arreter a la premiere erreur. Bootstrap conserve les paquets supplementaires de la venv existante (--inexact); pour une reproduction stricte, utiliser un environnement neuf sur une copie propre du depot avec uv sync --locked. Ne pas supprimer la venv existante sans accord. Les scripts n'installent pas d'interpreteur. Les tests n'installent rien (--no-sync). Lancer bootstrap deux fois et verifier que uv.lock ne change pas. Les tests rapides sont hors reseau; -Network active explicitement le service vocal, -All active tous les tests dont reseau (uniquement si autorise). FFmpeg et FFprobe externes, variables ALEXTECH_FFMPEG_PATH et ALEXTECH_FFPROBE_PATH dans le processus PowerShell; la lecture automatique de .env appartient a P02.03.

## Manim
Cairo, fond #0F172A, 1080x1920/30 FPS, cadre 8 x 14,2222, cache autorise. Test 360x640/15 FPS dans tmp_path; aucun besoin de LaTeX pour Text. Sur Linux, Cairo/Pango et outils de compilation peuvent etre necessaires si roues absentes; suivre la documentation. En cas d'erreur Windows, verifier roues Python 3.12 x64 et bibliotheques natives; ne pas forcer les versions. Alpha non valide, P05.06.

## Edge-TTS
Communicate.stream() fournit les blocs audio et metadonnees; save() permet d'ecrire l'audio. Parametres rate, pitch, volume, voix (list_voices), boundary=WordBoundary; offset et duration en unites de 100 ns (10 000 par ms). API candidate a confirmer apres installation. Distinguer erreurs reseau, voix, service et absence d'audio; inspecter edge_tts.exceptions de la version verrouillee. Aucun secret API. Connexion requise et service sans garantie; licence du code distincte des droits commerciaux du service et de la voix. Ne lancer le test reseau que si les conditions le permettent; alternative commerciale licenciee a examiner.

## Mise a jour et Git
uv lock --upgrade-package NOM puis uv sync --locked, tests et examen du diff avant commit. Ne pas maintenir de requirements.txt concurrent. Ajouter .ruff_cache/, .mypy_cache/ et .coverage.* a .gitignore existant sans remplacer ses regles. Verifier git check-ignore sur .venv, caches et secrets; uv.lock et configurations ne doivent pas etre ignores. Ne publier qu'apres resolution et tests bloquants. Aucun moteur metier ni CLI.

## Sources consultees 2026-12-07
- https://docs.python.org/3.12/
- https://docs.astral.sh/uv/concepts/projects/sync/
- https://docs.manim.community/en/stable/installation/uv.html
- https://pypi.org/project/manim/
- https://github.com/rany2/edge-tts
- https://docs.pydantic.dev/latest/
- https://ffmpeg.org/documentation.html
- https://docs.pytest.org/en/stable/
- https://docs.astral.sh/ruff/

Les versions exactes sont lues dans uv.lock; les licences transitives restent à contrôler.

## Validation Windows — 7 décembre 2026
Python 3.12.6, uv : résolution de 78 paquets; synchronisation verrouillée confirmée par bootstrap corrigé. Tests rapides : 5 réussis; intégration : 10 réussis; rendu Manim Cairo : 6 réussis (dont les 5 tests unitaires). Ruff lint et formatage : réussis (28 fichiers); mypy : aucun problème dans 9 fichiers. Correction du formatage et du scope pytest-asyncio appliquée. Avertissement audioop de Pydub non bloquant sous Python 3.12. Verrou réel publié : commit 4caac649dd63cacb0ca1b00a6f516985ab36c153. Manim 0.22.1, Edge-TTS 7.4.2, Pydantic 2.14.4, jsonschema 4.26.0, HTTPX 0.29.0, Pillow 13.0.0, python-dotenv 1.2.4, Typer 0.29.3, Rich 15.0.0, pytest 9.2.0, pytest-cov 7.1.0, pytest-asyncio 1.5.0, Ruff 0.17.6, mypy 2.4.1, Packaging 26.4 (versions lues dans uv.lock).
Réserves : voix et WordBoundary réseau non testés; idempotence de bootstrap sur deux exécutions réussies, contrôle exhaustif des exclusions et reproduction sur clone neuf non démontrés. Rendu 1080x1920 et alpha non validés. Ressources disque/RAM à surveiller. Aucun moteur métier développé.
