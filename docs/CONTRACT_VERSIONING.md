# Versionnement des contrats JSON

La première version est 1.0.0, intégrant P02.01-R1. `schema_version` est obligatoire dans tous les documents; le registre identifie le schéma exact. Les URI versionnées sont des identifiants logiques, résolus localement, jamais des URL à télécharger. JSON Schema Draft 2020-12 est la source de vérité.

- Major : rupture de compatibilité structurelle ou sémantique.
- Minor : évolution compatible démontrée par tests anciens documents/nouveaux consommateurs et nouveaux documents/anciens consommateurs lorsque requis. Avec additionalProperties:false, un champ supplémentaire peut être incompatible.
- Patch : correction compatible, sans changement de sens ni invalidation d'un document anciennement valide.

Ne jamais réutiliser une URI publiée pour une autre signification. Conserver chaque version publiée et ses exemples; les versions suivantes nécessitent un emplacement distinct et des entrées de registre versionnées. Les changements de version et migrations sont explicites; aucune migration ou conversion silencieuse. Tester les références locales, les exemples, les trois modes, les tests négatifs, la parité et les fichiers générés (à partir de P02.02) avant publication. Documenter tout changement dans contracts/CHANGELOG.md et docs/PROGRESS.md. Aucun schéma 1.0.0 n'existait avant cette livraison.
