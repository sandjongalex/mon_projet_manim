# Architecture modulaire

## Frontières
- `engine/project_manager/` : Création, configuration, état, historique, orchestration et reprise.
- `engine/script/` : Validation du scénario, scènes, narration, textes, instructions visuelles, recherche média et appels à l'action.
- `engine/audio/` : Edge-TTS, segments, WordBoundary, normalisation et timeline globale.
- `engine/media/` : Recherche, fournisseurs, téléchargement, licences, métadonnées, déduplication, prévisualisation et sélection manuelle.
- `engine/animation/` : Orchestration Manim, composants, durées, transparence et validation.
- `engine/captions/` : WordBoundary, segmentation, synchronisation, karaoké, SRT et VTT.
- `engine/video/` : Manifeste de montage, audio, médias, animations, transitions, sous-titres et export MP4 via Remotion.
- `engine/quality/` : Contrôle des fichiers, durées, codecs, résolution, FPS, alpha, synchronisation et rapport.
- engine/core/ : configuration, chemins, exceptions, journalisation, processus externes, validation et utilitaires partagés; aucune dépendance métier.
- manim_engine/ : composants, templates, scènes et profils; logique graphique seulement.
- remotion_engine/ : composants et compositions React/TypeScript; aucun accès arbitraire aux sources Python.

Le Project Manager orchestre les moteurs. Chaque moteur peut dépendre de core et des contrats, mais ne doit pas importer un autre moteur métier pour obtenir ses données. Les adaptateurs Animation et Video invoquent leurs outils de rendu respectifs par interfaces explicites. Les dépendances de données sont distinctes des imports; les contrats validés évitent les cycles.

## Flux prévu
```mermaid
flowchart TD
 PM[Project Manager] --> S[Script Engine]
 S --> A[Audio Engine]
 S --> M[Media Engine]
 A --> T[Timeline audio]
 T --> C[Captions Engine]
 T --> N[Animation Engine]
 S --> N
 N --> MN[Manim]
 M --> V[Video Engine]
 T --> V
 C --> V
 MN --> V
 V --> R[Remotion]
 R --> Q[Quality Control]
 Q --> O[Export validé ou rapport]
```

Audio final comme référence temporelle; millisecondes dans les contrats et précision d'échantillons dans le traitement audio. Les scènes, animations et sous-titres s'alignent sur cette timeline. Média : vérifier licence, attribution et provenance avant utilisation; conserver les manifestes de provenance nécessaires à la reproductibilité dans des emplacements versionnables hors build.

## Structure cible d'un projet (non générée ici)
```text
projects/project-id/
  project.json
  script.json
  assets/
    images/
    videos/
    custom/
    downloaded/
  build/
    audio/
      segments/
      narration.wav
    animations/
    timeline.json
    captions.json
    media_manifest.json
    animation_manifest.json
    render_manifest.json
    qc_report.json
    state.json
  output/
    final.mp4
    captions.srt
    captions.vtt
    credits.txt
```

assets/downloaded/ est réservé aux médias téléchargés volumineux; les ressources sources autorisées et manifestes de provenance reproductibles peuvent être versionnés hors dossiers ignorés. Les sources ne sont jamais modifiées par le rendu. Les dossiers build/output sont reconstruisibles et ignorés.

## Validation et reprise
Valider chaque contrat en entrée et sortie, vérifier les artefacts réels avant d'enregistrer une étape terminée, conserver état et historique, reprendre uniquement les étapes dont les entrées et sorties restent valides. Quality vérifie codecs, durée, résolution, FPS, transparence et synchronisation via les outils adaptés. Aucun schéma, moteur ou protocole de reprise n'est implémenté à P01.02.
Sur Windows, chemins relatifs, arguments de processus séparés, gestion des espaces. Prévisualisations 360 × 640 et rendu séquentiel recommandés sur le PC audité; cible finale 1080 × 1920/30.
