# Roadmap officielle — 58 prompts

| Phase | Intitulé | Prompts | Dépendances principales |
|---|---|---:|---|
| 1 | Audit et préparation | 5 | Aucune |
| 2 | Architecture centrale et Timeline Engine | 6 | 1 |
| 3 | Audio Engine (reporté après le pilote silent) | 6 | 2 |
| 4 | Media Engine | 8 | 2 |
| 5 | Animation Engine piloté par timeline | 6 | 2 (3 facultative, narrated) |
| 6 | Textes pédagogiques et sous-titres facultatifs | 4 | 2 (3 facultative, narrated) |
| 7 | Video Engine — trois modes | 7 | 2, 4, 5, 6 (3 facultative) |
| 8 | Projet pilote DS3231 (silent par défaut) | 5 | 7 |
| 9 | Tests et optimisation | 6 | 8 |
| 10 | Industrialisation | 5 | 9 |

## Identifiants
### Audit et préparation
- P01.01 — Audit environnement
- P01.02 — Initialisation du dépôt et AGENTS.md
- P01.03 — Configuration Python et verrouillage
- P01.04 — Initialisation Remotion
- P01.05

### Architecture centrale
- P02.01 — Définition formelle des contrats intégrant R1 (timeline indépendante de la voix-off)
- P02.02 — Validation Python et génération des types TypeScript
- P02.03 — Configuration centrale, chemins sécurisés, journalisation et gestion des erreurs
- P02.04
- P02.05
- P02.06

### Audio Engine
- P03.01
- P03.02
- P03.03
- P03.04
- P03.05
- P03.06

### Media Engine
- P04.01
- P04.02
- P04.03
- P04.04
- P04.05
- P04.06
- P04.07
- P04.08

### Animation Engine
- P05.01
- P05.02
- P05.03
- P05.04
- P05.05
- P05.06

### Captions Engine
- P06.01
- P06.02
- P06.03
- P06.04

### Video Engine
- P07.01
- P07.02
- P07.03
- P07.04
- P07.05
- P07.06
- P07.07

### Projet pilote DS3231
- P08.01
- P08.02
- P08.03
- P08.04
- P08.05

### Tests et optimisation
- P09.01
- P09.02
- P09.03
- P09.04
- P09.05
- P09.06

### Industrialisation
- P10.01
- P10.02
- P10.03
- P10.04
- P10.05

Les intitulés non fournis ne sont pas inventés. Respecter les prérequis du prompt officiel avant chaque étape.

## Priorité R1
L'ordre d'exécution des travaux audio P03.01–P03.06 est reporté après la première vidéo silencieuse DS3231, conformément à la décision utilisateur. Les 58 identifiants sont conservés. Les phases visuelles ne doivent pas dépendre de la voix-off en mode silent. Les dépendances non audio restent en vigueur; les éventuels prérequis audio des anciens prompts devront être adaptés au mode de production sans supprimer les fonctionnalités existantes. Les modes music_only et narrated restent représentables par les contrats.
