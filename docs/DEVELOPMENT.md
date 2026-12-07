# Développement et synchronisation

ChatGPT / Agent IA ↔ GitHub (main) ↔ Windows / VS Code → tests et rendus locaux.

## Avant de modifier
Lire AGENTS.md, ARCHITECTURE.md, PROGRESS.md. Vérifier `git status`, `git branch --show-current`, `git log -5 --oneline`. Ne pas afficher des URL contenant des secrets. Sur Windows, conserver les changements non enregistrés; les examiner avant toute synchronisation.

## Récupérer
```powershell
git status --short
git fetch origin
git log --oneline --left-right HEAD...origin/main
git pull --ff-only origin main
```
Exécuter pull seulement si l'arbre est propre et sans divergence. En cas de conflit ou divergence, arrêter et examiner les fichiers; sauvegarder les modifications locales utiles par un commit explicite, puis convenir d'une intégration sans écrasement. Aucun reset --hard ni force-push.

## Publier
Examiner git diff et git diff --check, réaliser les tests disponibles, ajouter uniquement les chemins voulus, commit, puis git push origin main. Si le distant a évolué, arrêter et réexaminer. L'agent contrôle l'état distant et documente ses tests; l'utilisateur contrôle l'arbre local Windows, exécute les tests et transmet les résultats. Aucun mécanisme de synchronisation automatique installé ici.

## Audit
Si scripts/doctor.ps1 est présent localement, exécuter powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\doctor.ps1 -SelfTest. Les fichiers P01.01 livrés localement ne figurent pas encore dans le distant au début de P01.02; conserver et intégrer après examen. Aucune installation système dans cette phase.
Les scripts PowerShell utilisent CRLF et doivent préserver la compatibilité d'encodage avec Windows PowerShell 5.1 (UTF-8 BOM pour texte non ASCII). Ne pas renormaliser massivement les anciens fichiers. Les fichiers déjà suivis ne sont pas retirés par .gitignore.
