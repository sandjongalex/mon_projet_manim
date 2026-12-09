# Génération des contrats

Source unique : contracts/registry.json et contracts/schemas/*.schema.json (Draft 2020-12).
Les modèles Pydantic de premier niveau sont construits à l'import, sans fichier généré Python.
Le générateur TypeScript interne (version initiale 1) produit 11 fichiers dans remotion_engine/src/generated.
Ne pas modifier ces fichiers manuellement. Prettier verrouillé par npm assure la représentation canonique.

Commandes à la racine :

```powershell
uv run python scripts/generate_contracts.py
uv run python scripts/generate_contracts.py --check
uv run python scripts/check_contracts.py
```

Dans remotion_engine : npm run generate:types, npm run check:types, npm run test:contracts.
Modifier uniquement les schémas selon la politique de versionnement, régénérer, vérifier puis committer.
Le mode check ne modifie pas les fichiers.
Ajv 8.20.0, sans coercition ni valeurs par défaut ni suppression de propriétés.
strictRequired et strictTypes sont désactivés pour les sous-schémas conditionnels existants;
les contraintes required, type, if/then/else et not restent actives.
La parité structurelle est vérifiée sur 24 exemples et 8 mutations communes par exemple
(192 décisions par langage). Les cas conditionnels supplémentaires restent à étendre.
Les types statiques ne représentent pas toutes les contraintes (conditions, motifs et bornes);
la validation runtime reste obligatoire. Aucune validation physique des médias ni preuve de licence.
