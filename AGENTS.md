# Règles permanentes des agents — ALEX_TECH VIDEO ENGINE

## Général
- Lire ce fichier, docs/ARCHITECTURE.md et docs/PROGRESS.md avant toute modification. Identifier le prompt, ses prérequis et son périmètre.
- Ne pas anticiper les phases suivantes ni réécrire un composant fonctionnel sans justification. Préserver les travaux existants.
- Ne jamais inventer une API, une fonctionnalité ou un résultat de test. Consulter les documentations officielles lorsque nécessaire.

## Architecture
- Respecter les huit moteurs et leurs frontières. Core ne dépend d'aucun moteur métier. Éviter les cycles et les écritures arbitraires dans les sources d'un autre moteur.
- Utiliser les contrats JSON officiels, sans dupliquer les formats. Centraliser les paramètres partagés.
- Séparer logique métier et rendu; moteurs génériques indépendants des sujets. Aucune donnée DS3231 codée en dur dans les moteurs.
- Les huit contrats JSON officiels sont versionnés dans contracts/registry.json. JSON Schema est la source de vérité. Le Timeline Engine est un service central orchestré par le Project Manager; aucun moteur métier ne produit indépendamment la timeline définitive.

## Python
- Annotations de types, interfaces publiques documentées, pathlib, journalisation structurée et exceptions explicites.
- Pas de chemins absolus propres à un PC. Respecter les dépendances verrouillées.

## TypeScript
- Mode strict; any uniquement avec justification. Réutiliser les types des contrats officiels.
- Séparer composants, compositions et utilitaires. Rendu déterministe pour mêmes données et paramètres.

## Audiovisuel
- Timeline Engine central = référence temporelle unique. Millisecondes entières et intervalles semi-ouverts; précision interne audio en échantillons. L'audio et WordBoundary sont facultatifs, et la narration ne détermine la durée que pour les scènes de politique narration. Silent par défaut; développement audio reporté après le premier pilote silencieux.
- Manim produit les animations techniques; Remotion compose le montage final. Dimensions et FPS configurables.
- Respecter les zones de sécurité et les licences; valider techniquement toute représentation électronique importante.
- Limiter la concurrence de rendu selon RAM/disque et préserver les artefacts de provenance nécessaires.

## Git
- Travailler sur main. Vérifier état et historique avant modification; préserver les changements locaux et distants.
- Aucun force-push, reset --hard ou écrasement automatique. Arrêter si conflit ou test bloquant.
- Ne pas versionner les secrets ni systématiquement les productions volumineuses. Exécuter les vérifications disponibles avant publication.

## Livraison
- Documenter fichiers créés et modifiés, tests exécutés/non exécutés, limites et blocages.
- Mettre à jour docs/PROGRESS.md, indiquer le prochain prompt et s'arrêter au périmètre demandé.
