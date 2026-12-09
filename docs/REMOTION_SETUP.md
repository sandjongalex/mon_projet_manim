# P01.04 — Remotion (validation technique avec réserves)

Node 26.14.0 et npm 12.2.3 observés sur Windows. Node 24 également autorisé par package.json, mais non testé. Remotion 4.0.549, paquets officiels alignés, React 19, TypeScript 5.9, ESLint 9, Vitest 4, Prettier 3. package-lock.json réel publié. esbuild 0.28.1 explicitement autorisé.

## Windows
Synchroniser main avant installation. Vérifier l'espace disque. Dans remotion_engine :
```powershell
node --version
npm --version
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run render:smoke
npm run render:smoke -- --full
npm audit
npm run studio
```
Prettier ne touche que les nouveaux fichiers Remotion. Arrêter à la première erreur. Après fermeture du Studio, à la racine : `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\bootstrap-node.ps1`. Répéter pour vérifier l'idempotence, comparer le hash du lock. Ne pas utiliser --force ou --legacy-peer-deps. Examiner npm audit, distinguer dev/production.

Studio : localhost uniquement; relever l'URL réelle, vérifier SmokeTest, lecture, scrubbing, dimensions et durée. Le navigateur Chrome Headless Shell peut être téléchargé par Remotion au premier rendu; suivre https://www.remotion.dev/docs/miscellaneous/chrome-headless-shell, ne pas désactiver les protections. Aucun navigateur système installé par le script. Rendu séquentiel (concurrency 1), 360x640 ou 1080x1920 à 30 fps, 150 images, 5 s, H.264/AAC. Tolérance durée 0,15 s; début audio 0,1 s. FFmpeg/FFprobe via PATH ou ALEXTECH_FFMPEG_PATH/ALEXTECH_FFPROBE_PATH. Son synthétique 440 Hz, 48 kHz, PCM, volume modéré. PNG alpha avec coin transparent et centre opaque; vérification RGB sur MP4 avec tolérance de compression. Vidéo alpha WebM/MOV non validée; conversion en séquence PNG RGBA candidate à tester en P05.06/P07.04. Les médias synthétiques sont régénérés dans public/smoke-assets (ignoré), les résultats dans out/smoke-* (ignoré). Effacer uniquement ses propres résultats si besoin.

Python transmettra les propriétés validées issues de render_manifest.json via processus local, bundle, selectComposition, renderMedia; pas de serveur HTTP métier. staticFile résout les médias autorisés dans public; une stratégie de staging contrôlé des assets de projets sera définie ultérieurement. Aucun chemin absolu dans les composants.

Licence : vérifier https://www.remotion.dev/docs/license/pricing et https://www.remotion.dev/docs/license/faq ; gratuit pour individus et équipes admissibles jusqu'à trois personnes, au-delà licence appropriée. Effectif ALEXTECH et type d'exploitation à confirmer avant usage commercial. Sources consultées 2026-12-07 : https://nodejs.org/en/about/previous-releases ; https://www.remotion.dev/docs/ ; https://www.remotion.dev/docs/media/audio ; https://www.remotion.dev/docs/renderer/select-composition ; https://www.npmjs.com/package/@remotion/bundler ; https://eslint.org/docs/latest/use/getting-started/ .

## Validation Windows — 9 décembre 2026 (P01.04)
Node 26.14.0, npm 12.2.3, Remotion 4.0.549 aligné, esbuild 0.28.1 autorisé explicitement dans allowScripts. Verrou npm publié dans 31add84fd7a457bdb8c3ac37d6ad3139cc46ee1b. npm install et npm ci réussis initialement en 4.0.548; audit initial : six alertes élevées liées à ws, corrigées par la mise à jour coordonnée vers 4.0.549 (audit utilisateur : 0 vulnérabilité). TypeScript, ESLint, Prettier et Vitest (2/2) réussis avant cette mise à jour; nouvelle exécution non attestée. ESLint 9 obsolète, migration à traiter séparément.
Rendus Windows réels à 360x640 et 1080x1920, 30 FPS, 150 images, 5 s, H.264 et AAC LC 48 kHz stéréo, audio 5,013 s. PNG alpha validé par pixels dans les deux rendus. Tailles MP4 : 313224 et 427470 octets. Chromium Headless Shell 158.0.8127.2 téléchargé. Échec ENOBUFS initial en pleine résolution corrigé par tampon RGB dimensionné et contrôle de longueur (commit e97c4b2cc4a9b2fe35aa3410b32a282df03ea1f8); nouveau rendu Full HD PASS confirmé par journal utilisateur. Les médias générés ne sont pas versionnés.
Restent à attester : npm ci sur verrou final, contrôles qualité après correctif, Studio interactif, bootstrap idempotent, intégration des scripts PowerShell communs, chemins avec espaces, régression Python. Alpha vidéo exploratoire reporté à P05.06/P07.04. Licence à confirmer avant exploitation commerciale. Statut WAITING_LOCAL_VALIDATION; P01.05 non validée.


## Commandes communes
Depuis la racine : `./scripts/bootstrap.ps1 -Mode Python` (défaut), `-Mode JavaScript` ou `-Mode Full`. `./scripts/test.ps1 -JavaScript` contrôle TypeScript, ESLint, Prettier et Vitest sans réinstallation; ajouter `-Render` pour le rendu rapide ou `-FullRender` pour 1080x1920. `-Integration -Quality` conserve les contrôles Python. `-All` conserve les anciens tests Python, y compris réseau, et ajoute JavaScript : ne pas utiliser si le réseau Edge-TTS n'est pas autorisé. `./scripts/doctor.ps1` vérifie aussi les dépendances dans remotion_engine. Validation Windows des nouveaux scripts en attente.

## Clôture technique P01.04 — 9 décembre 2026
Preuves locales utilisateur : npm ci final, typecheck, lint, format et Vitest 2/2 PASS; audit npm 0; bootstrap Node répété, hash du verrou identique; régression Python 10 PASS, 2 désélectionnés, Ruff et mypy PASS. Syntaxe des quatre scripts PASS; test.ps1 -JavaScript PASS; doctor corrigé : code de sortie 0 communiqué (journal complet final non fourni); bootstrap.ps1 -Mode Full : trois confirmations PASS. Studio : lecture de l'animation et son confirmée par utilisateur. Jonction Windows temporaire avec espaces : test.ps1 -JavaScript -Render PASS, exit 0, 360x640, 30 fps, 150 images, H.264/AAC 48 kHz stéréo, vidéo 5 s/audio 5,013 s, PNG alpha PASS, 313224 octets. Vitest et chemin de sortie résolus vers la racine réelle : test d'accès par jonction réussi, installation physique sous chemin avec espaces non démontrée. Manim et FFmpeg ont réellement rendu dans des dossiers temporaires avec espaces. Full HD déjà validé. Aucun moteur métier ajouté.
Licence Remotion v4.0.549 consultée le 09/12/2026 : https://github.com/remotion-dev/remotion/blob/v4.0.549/LICENSE.md ; gratuit pour particulier ou entreprise admissible jusqu'à 3 employés, y compris création commerciale de vidéos; effectif/éligibilité ALEXTECH à confirmer avant usage commercial; ne pas redistribuer une dérivée de Remotion en violation de la licence. Voix Edge-TTS commerciale à vérifier séparément. Alpha vidéo exploratoire reporté; ESLint 9 obsolète; ressources limitées. Node 24 et Linux non testés. Les exclusions Git et absence de secrets doivent être revérifiées en P01.05; état Git local final non attesté, fichiers non suivis précédemment signalés. Statut technique VALIDATED avec réserves explicites, P01.05 peut commencer (PENDING).
