# ALEX_TECH VIDEO ENGINE

Moteur modulaire de production automatisée de vidéos pédagogiques pour ALEXTECH ACADEMY : Arduino, ESP32, STM32, IoT, électronique et systèmes embarqués. Pilote prévu : RTC DS3231 avec Arduino Uno. Format cible configurable : 1080 × 1920 à 30 FPS.

## Architecture
Python orchestre les huit moteurs; Manim Community réalise les animations, Edge-TTS la narration, FFmpeg/FFprobe les traitements et contrôles, React/TypeScript/Remotion la composition.
- `engine/project_manager/` : Création, configuration, état, historique, orchestration et reprise.
- `engine/script/` : Validation du scénario, scènes, narration, textes, instructions visuelles, recherche média et appels à l'action.
- `engine/audio/` : Edge-TTS, segments, WordBoundary, normalisation et timeline globale.
- `engine/media/` : Recherche, fournisseurs, téléchargement, licences, métadonnées, déduplication, prévisualisation et sélection manuelle.
- `engine/animation/` : Orchestration Manim, composants, durées, transparence et validation.
- `engine/captions/` : WordBoundary, segmentation, synchronisation, karaoké, SRT et VTT.
- `engine/video/` : Manifeste de montage, audio, médias, animations, transitions, sous-titres et export MP4 via Remotion.
- `engine/quality/` : Contrôle des fichiers, durées, codecs, résolution, FPS, alpha, synchronisation et rapport.

## Organisation
- engine/ : orchestration et services transversaux dans core/.
- manim_engine/ : bibliothèques graphiques et scènes.
- remotion_engine/ : composition TypeScript future (P01.04).
- contracts/ : schémas et exemples futurs (P02.01).
- projects/, profiles/, templates/ : projets, profils et modèles.
- tests/, scripts/, docs/, .github/workflows/ : tests, outils, documentation, futures automatisations.

## Développement
Windows x64, Git, PowerShell, Python 3.12, uv, Node.js/npm, FFmpeg/FFprobe. Audit local transmis : Python 3.12.6 et FFmpeg 9.1 fonctionnels; Node 26.14.0 à valider; Manim, Edge-TTS et Remotion absents. RAM et disque limités. Voir docs/PROGRESS.md.
Aucun moteur ni CLI métier opérationnel. Ne pas installer de dépendances avant les phases dédiées. Synchroniser selon [DEVELOPMENT](docs/DEVELOPMENT.md).

## Documentation
[Architecture](docs/ARCHITECTURE.md) · [Contrats](docs/CONTRACTS.md) · [Roadmap](docs/ROADMAP.md) · [Progression](docs/PROGRESS.md) · [Règles agents](AGENTS.md) · [ADR](docs/adr/0001-modular-architecture.md)
