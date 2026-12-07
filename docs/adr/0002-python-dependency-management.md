# ADR 0002 — Gestion des dependances Python
Statut : propose, en attente de resolution et validation Windows.

Probleme : reproduire un environnement multi-outils sans divergences de versions.
Decision : Python 3.12.x, pyproject.toml comme declaration, uv.lock genere uniquement par uv, .venv locale. Projet non package a ce stade (tool.uv.package=false), imports depuis la racine, aucune CLI prematuree. Packaging explicite a revoir lorsqu'une distribution sera necessaire.
Alternatives : pip + requirements manuels (risque de divergence), Poetry (autre outil), conda (gestion native utile mais environnement plus lourd). uv centralise resolution et synchronisation. Limites : dependances natives et executable FFmpeg externes, reseau necessaire pour premiere installation, compatibilite des roues a tester. Mise a jour ciblee uv lock --upgrade-package NOM, synchronisation verrouillee et tests avant publication.
