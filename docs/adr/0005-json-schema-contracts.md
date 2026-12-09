# ADR 0005 — Contrats JSON versionnés

Date : 9 décembre 2026. Décision adoptée pour P02.01 avec R1.

**Contexte.** Python, Manim et Remotion doivent partager des données stables sans dépendance entre moteurs métier.

**Décision.** JSON Schema Draft 2020-12 est l'autorité structurelle; huit documents métier, un schéma commun et un registre explicite. Version 1.0.0, références locales, propriétés inconnues interdites dans les objets fermés. Les invariants temporels, identifiants, ressources et relations inter-documents exigent une validation sémantique distincte. Les modèles Python et TypeScript seront dérivés des schémas en P02.02. Les exemples sont synthétiques et ne représentent pas des productions physiques. Voir ADR 0006 pour le découplage de l'audio et CONTRACT_VERSIONING.md pour les évolutions.

**Alternatives.** Interfaces TypeScript seules (pas de validation runtime ni autorité partagée), modèles Python seuls (source liée à un langage), formats ad hoc (risque de divergence). Écartées.

**Conséquences.** Les schémas sont indépendants des services externes. Leur évolution est versionnée; les générateurs ne doivent pas imposer des simplifications incompatibles. Les schémas ne prouvent pas la présence physique des ressources ou les droits d'utilisation.
