# ALEX_TECH VIDEO ENGINE

Moteur modulaire de production automatisée de vidéos pédagogiques pour ALEXTECH ACADEMY : Arduino, ESP32, STM32, IoT, électronique et systèmes embarqués. Pilote prévu : RTC DS3231 avec Arduino Uno. Format cible configurable : 1080 × 1920 à 30 FPS.

## Architecture
Python orchestre les huit moteurs; Manim Community réalise les animations, Edge-TTS la narration facultative (développement reporté), FFmpeg/FFprobe les traitements et contrôles, React/TypeScript/Remotion la composition.
- `engine/project_manager/` : Création, configuration, état, historique, orchestration et reprise.
- `engine/script/` : Validation du scénario, scènes, narration, textes, instructions visuelles, recherche média et appels à l'action.
- `engine/audio/` : Edge-TTS, segments, WordBoundary, normalisation et durées audio facultatives.
- `engine/media/` : Recherche, fournisseurs, téléchargement, licences, métadonnées, déduplication, prévisualisation et sélection manuelle.
- `engine/animation/` : Orchestration Manim, composants, durées, transparence et validation.
- `engine/captions/` : WordBoundary, segmentation, synchronisation, karaoké, SRT et VTT.
- `engine/video/` : Manifeste de montage, audio, médias, animations, transitions, sous-titres et export MP4 via Remotion.
- `engine/quality/` : Contrôle des fichiers, durées, codecs, résolution, FPS, alpha, synchronisation et rapport.

Le Timeline Engine central (cible) est la référence temporelle indépendante de l'audio. Les premières productions seront silent; music_only et narrated sont des modes facultatifs. Voir [ADR 0006](docs/adr/0006-audio-independent-timeline.md).

## Organisation
- engine/ : orchestration et services transversaux dans core/.
- manim_engine/ : bibliothèques graphiques et scènes.
- remotion_engine/ : composition TypeScript et tests Remotion (P01.04).
- contracts/ : contrats JSON 1.0.0 et exemples P02.01-R1.
- projects/, profiles/, templates/ : projets, profils et modèles.
- tests/, scripts/, docs/, .github/workflows/ : tests, outils, documentation, futures automatisations.

## Développement
Windows x64, Git, PowerShell, Python 3.12, uv, Node.js/npm, FFmpeg/FFprobe. Validation locale : Python 3.12.6, FFmpeg/FFprobe 9.1, Manim 0.22.1 et Edge-TTS 7.4.2 (import seulement). Node 26.14.0/npm 12.2.3 et Remotion 4.0.549 : rendus synthétiques 360 × 640 et 1080 × 1920 validés. P01.04 validée techniquement avec réserves documentées; P01.05 validée techniquement avec réserves documentées. P02.01-R1 en recette CI. RAM et disque limités. Voir docs/PROGRESS.md.
Aucun moteur ni CLI métier opérationnel. Les dépendances Python sont verrouillées dans uv.lock. Suivre [PYTHON_SETUP](docs/PYTHON_SETUP.md) pour préparer .venv et lancer les tests. Les dépendances JavaScript sont verrouillées dans remotion_engine/package-lock.json. Voir [REMOTION_SETUP](docs/REMOTION_SETUP.md) pour npm ci, les tests et les rendus. Synchroniser selon [DEVELOPMENT](docs/DEVELOPMENT.md).

## Documentation
[Architecture](docs/ARCHITECTURE.md) · [Contrats](docs/CONTRACTS.md) · [Roadmap](docs/ROADMAP.md) · [Progression](docs/PROGRESS.md) · [Règles agents](AGENTS.md) · [ADR](docs/adr/0001-modular-architecture.md)
