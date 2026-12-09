# ADR 0007 — Validation et génération des contrats

Statut : proposé, implémentation P02.02 en cours de validation.

JSON Schema Draft 2020-12 est la source de vérité. Python jsonschema valide les documents
et Pydantic fournit une représentation typée dérivée du schéma. TypeScript est généré
de manière déterministe par un générateur local, avec Ajv 8.20.0 pour la validation runtime.
Les références sont résolues sans téléchargement. Les vérifications temporelles et
inter-contrats restent en Python. Les modes silent, music_only, narrated partagent
les mêmes schémas; aucun moteur audio requis.

Alternatives : datamodel-code-generator et json-schema-to-typescript sont envisageables,
mais non intégrés à ce lot; leur compatibilité complète n'a pas été testée.
Le générateur actuel couvre les types, propriétés et références des schémas v1.
Les conditions et contraintes fines sont évaluées par les validateurs JSON Schema,
pas par les types statiques. Les modèles imbriqués Pydantic restent à compléter.
La validation physique des ressources et la preuve juridique des licences sont hors périmètre.
