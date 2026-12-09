# ADR 0006 — Timeline indépendante de la voix-off

- Date : 9 décembre 2026
- État : décision adoptée ; recette CI des contrats à confirmer.
- Périmètre : P02.01-R1, sans implémentation d'un moteur métier.

## Contexte

Les premières productions ALEXTECH doivent fonctionner sans voix-off. Les ADR et documents antérieurs prenaient l'audio final comme horloge principale. Aucun schéma officiel 1.0.0 n'existait dans le commit de référence 0124929 ; le changement est intégré à la première version sans migration d'un contrat publié.

## Décision

Le Timeline Engine est un service de l'architecture centrale, proposé dans engine/timeline/, orchestré par le Project Manager. Il produit timeline.json à partir du scénario, des événements visuels, des ressources et, seulement si nécessaire, des durées audio mesurées. Aucun moteur métier ne devient propriétaire de la timeline. Le service n'est pas créé dans cette livraison de contrats.

- silent : valeur initiale à matérialiser par le futur créateur de projet ; aucune piste, aucune configuration vocale, aucune requête Edge-TTS.
- music_only : au moins une piste musicale ou un effet sonore, sans narration.
- narrated : au moins une piste de narration ; musique et effets sonores facultatifs. Les WordBoundary sont conservés lorsque le fournisseur et le besoin le justifient.
- La durée est calculée par scène (fixed, content, narration) puis résolue dans une timeline absolue. Les ressources audio ne peuvent pas prolonger implicitement une scène fixe ; un débordement doit être signalé et résolu explicitement.
- Temps contractuel : millisecondes entières, intervalles [start_ms, end_ms). Pour un FPS entier, F(t) = (t * fps + 999) // 1000. Le nombre d'images est F(total_duration_ms). Appliquer cette fonction aux bornes absolues, jamais aux durées arrondies séparément. Un événement visuel destiné à être rendu doit couvrir au moins une image.
- Textes pédagogiques et sous-titres vocaux sont deux catégories distinctes. Les textes pédagogiques n'utilisent pas WordBoundary.
- Le manifeste Remotion peut omettre les pistes audio en mode silencieux. Il copie la durée et le nombre d'images de la timeline.
- Le contrôle qualité est conditionné par le mode. Une absence de narration attendue n'est pas une erreur ; une piste obligatoire manquante en est une.

## Conséquences

Cette décision remplace les affirmations relatives à l'audio comme référence temporelle unique dans les documents précédents. Les preuves et fixtures de P01.03 à P01.05 restent inchangées. Le moteur audio, ses dépendances, les tests audio et les interfaces WordBoundary sont conservés. Le développement audio est reporté après le premier pilote silencieux. Aucun composant React ni aucune scène Manim de production ne sont développés ici.

Les comparaisons entre champs et documents, les identifiants, les durées, la présence physique des fichiers, la synchronisation effective et les droits d'utilisation nécessitent des contrôles sémantiques en plus de JSON Schema. Les tests de ce lot illustrent une partie de ces invariants ; le validateur réutilisable et les types TypeScript relèvent de P02.02.
