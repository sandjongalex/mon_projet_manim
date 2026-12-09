# Contrats JSON — 1.0.0 (P02.01-R1)

Les contrats sont indépendants des technologies d'exécution. registry.json indexe huit contrats ; common.schema.json mutualise les définitions. Tous utilisent JSON Schema Draft 2020-12, des identifiants de schéma versionnés et des références résolues localement. Les URI alextech.example sont des identifiants logiques, pas des services web. Aucun accès réseau n'est requis pour la validation. Chaque document indique schema_version, project_id et production_mode. Les identifiants doivent être uniques dans leur collection ; les références sont résolues dans le projet correspondant.

| Contrat | Producteur | Consommateurs | Emplacement dans le projet |
|---|---|---|---|
| project.json | Project Manager | Tous | project.json |
| script.json | Script Engine / auteur | Timeline, Media, Audio (si activé), Animation, Captions, Video | script.json |
| timeline.json | Timeline Engine | Animation, Captions, Video, Quality | build/timeline.json |
| media_manifest.json | Media Engine | Timeline, Video, Quality | build/media_manifest.json |
| animation_manifest.json | Animation Engine | Video, Quality | build/animation_manifest.json |
| captions.json | Captions Engine | Video, Quality | build/captions.json |
| render_manifest.json | Video Engine | Remotion, Quality | build/render_manifest.json |
| qc_report.json | Quality Control | Project Manager, utilisateur | build/qc_report.json |

state.json reste distinct et interne. Les chemins de ressources sont relatifs à la racine du projet, utilisent /, et ne peuvent pas sortir de cette racine ; le futur résolveur doit aussi vérifier les liens symboliques et les chemins réels. Les exemples sont des documents de test synthétiques : leurs chemins ne promettent pas l'existence de médias réels.

## Modes et audio

| Mode | Narration | Musique / effets | Configuration voix | Pistes résolues |
|---|---|---|---|---|
| silent | interdite | interdits | absente | absentes ou tableau vide |
| music_only | interdite | au moins une catégorie activée | absente | au moins une piste musicale ou SFX |
| narrated | activée | facultatifs | obligatoire | au moins une narration |

production_mode est explicite dans les documents persistés. default: silent dans le schéma de projet est une annotation, pas une insertion automatique. Le futur créateur de projet doit matérialiser silent et les trois indicateurs audio à false lorsqu'aucun autre mode n'est choisi. Aucun WAV fictif, service vocal ou configuration Edge-TTS n'est exigé en mode silencieux. Les drapeaux du projet et les catégories de pistes de la timeline doivent correspondre. Les pistes comportent une référence de licence ; les droits réels doivent être vérifiés séparément. La piste de narration référence sa scène et son segment, avec timestamps WordBoundary facultatifs.

## Scénario et timeline

Les événements du scénario sont relatifs à la scène ; les événements de la timeline, pistes et sous-titres résolus sont absolus. Les scènes sont contiguës, sans trou ni chevauchement, de 0 à la durée totale. fixed exige duration_ms, sans narration imposée. content prend la plus grande borne de fin des événements/textes de la scène, plus padding_ms éventuel. narration exige des segments et le mode narrated ; la fin du dernier segment vocal résolu dans la scène, plus la marge, fixe la durée. Les événements visuels doivent tenir dans cette durée. Aucun ajustement implicite des scènes fixes ou des pistes hors limites. Les transitions appartiennent à la scène qui les déclare ; les éventuels recouvrements entre scènes seront traités comme événements de composition, pas comme des chevauchements de scènes.

Chaque événement résolu possède event_id, scene_id, event_type, start_ms, end_ms, target_reference. Les cibles sont les IDs de textes, sous-titres, médias, animations, pistes, transitions ou effets visuels. Le Timeline Engine peut créer des événements dérivés, par exemple une narration ou un sous-titre. Les événements du scénario doivent se retrouver dans la timeline après translation de l'origine temporelle.

À FPS entier : F(t) = (t * fps + 999) // 1000. Une scène ou un événement visuel occupe les indices de F(start_ms) inclus à F(end_ms) exclus. frame_count = F(total_duration_ms) ; ne jamais additionner des durées individuellement arrondies. La durée encodée peut différer de la durée nominale de moins d'une image, hors padding audio à vérifier séparément. Valeurs rationnelles de FPS non couvertes par cette version initiale. Dimensions et durée maximales sont des bornes de sécurité, non des performances garanties.

## Textes

Les textes pédagogiques contiennent un identifiant, contenu, type (plain, numeric, formula, code), intervalle et liste d'animations déclaratives : appear, typewriter, highlight, position, scale, fade. Une valeur numérique ou formule est représentée par du texte d'affichage, sans évaluation de code. Les effets portent leurs paramètres ; aucun moteur React n'est réalisé dans ce lot. Les sous-titres vocaux sont distincts, référencent une piste de narration, et peuvent inclure des mots horodatés. Ils sont interdits hors mode narrated. Les conditions détaillées des animations de texte sont vérifiées dans captions; leur cohérence avec les instructions de script doit être contrôlée par P02.02.

## Rendu et contrôle qualité

Le manifeste contient les propriétés de composition, le chemin de la timeline, ses durées/images/événements, le chemin de sortie, et éventuellement les pistes. Il doit être cohérent avec la timeline et la configuration du projet. La résolution des assets de composition reste à implémenter ; aucun WAV de substitution. Le rapport qualité exige cinq contrôles de base : video, audio, audio_license, narration, speech_sync. Les statuts sont pass, fail, not_applicable ; le mode interdit de déclarer non applicables les contrôles obligatoires. Le résultat global est fail si au moins un contrôle échoue. L'absence de piste, de WAV de narration et de WordBoundary en mode silent est normale. La présence d'une piste inattendue doit être détectée par le futur QC. En mode music_only, vérification des sources et des droits audio ; en mode narrated, présence et synchronisation de la narration, ainsi que sous-titres lorsqu'ils sont produits. Le rapport de cette version représente une recette achevée ; un contrôle obligatoire non exécuté ne peut être déclaré pass.

## Versionnement et validation

Version initiale 1.0.0. Voir CONTRACT_VERSIONING.md. JSON Schema vérifie la structure et les conditions locales. Il ne vérifie pas toutes les relations temporelles, les références croisées, la présence réelle des ressources ou les droits. Le test de ce lot vérifie des invariants sur les exemples et des mutations invalides. Le validateur de production et la génération des types TypeScript restent P02.02. Références : https://json-schema.org/draft/2020-12/ ; https://json-schema.org/understanding-json-schema/reference/conditionals ; https://json-schema.org/understanding-json-schema/reference/annotations ; https://python-jsonschema.readthedocs.io/en/latest/referencing/ .

Les demandes de scène peuvent aussi déclarer les listes media_requirements, animation_requests, transitions, visual_effects et audio_cues. Les événements les positionnent temporellement. Le manifeste de rendu référence les fichiers de captions, de médias et d'animations, sans incorporer leur contenu ni définir un protocole d'exécution. Les associations complètes entre demandes et fichiers réellement générés restent à implémenter en P02.02 et dans les moteurs concernés. Le schéma initial porte des références de licence, pas une attestation juridique ; ne pas assimiler une référence non vide à un droit vérifié. Les paramètres non définis par 1.0.0 ne doivent pas être inventés par le validateur.
