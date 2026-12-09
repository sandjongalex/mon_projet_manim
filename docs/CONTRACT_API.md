# Contract API — implementation partielle P02.02

JSON Schema 1.0.0 reste l'autorité. Le registre charge les références localement. Le chargeur rejette les doublons, constantes non finies, JSON non UTF-8 et documents trop volumineux ou profonds. Les rapports contiennent codes et chemins JSON Pointer. Les modèles Pydantic sont dérivés des propriétés de premier niveau et valident les documents via JSON Schema avant construction; les objets imbriqués restent des dictionnaires. La sérialisation revalide les données. Les utilitaires temporels utilisent des frontières entières et des fractions exactes.

Exemple Python :

```python
from pathlib import Path
from engine.core.contracts import load_contract
from engine.core.contracts.serialization import to_model, to_json

doc = load_contract(Path("contracts/examples/silent/project.json"), "project")
model = to_model("project", doc)
serialized = to_json(model)
```

validate_project_bundle contrôle les huit documents, les références et des invariants temporels. Les contrôles physiques et juridiques des médias ne sont pas réalisés; une référence de licence ne prouve pas les droits. Les validations complètes des licences et de la transparence, modèles imbriqués, génération TypeScript et parité restent à compléter. Aucun service vocal ni rendu n'est nécessaire.
