# Contrats prévus

Définition formelle en P02.01; aucun champ définitif ni schéma inventé ici. Les chemins sont relatifs à projects/project-id/.

| Contrat | Rôle | Producteur | Consommateurs | Emplacement |
|---|---|---|---|---|
| project.json | Configuration projet | Project Manager | Tous moteurs | project.json |
| script.json | Scénario et instructions | Script Engine / auteur | Audio, Media, Animation, Captions, Video | script.json |
| timeline.json | Référence temporelle | Audio | Animation, Captions, Video, Quality | build/timeline.json |
| media_manifest.json | Sélection et provenance des médias | Media | Video, Quality | build/media_manifest.json |
| animation_manifest.json | Animations rendues et métadonnées | Animation | Video, Quality | build/animation_manifest.json |
| captions.json | Sous-titres synchronisés | Captions | Video, Quality | build/captions.json |
| render_manifest.json | Plan de composition | Video | Remotion, Quality | build/render_manifest.json |
| qc_report.json | Résultats de contrôle | Quality | Project Manager, utilisateur | build/qc_report.json |

state.json est un état interne de production, distinct des huit contrats. Timestamps en millisecondes; précision audio interne en échantillons.
