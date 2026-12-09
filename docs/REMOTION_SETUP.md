# P01.04 — Remotion (candidat, non validé)

Node 26 LTS (26.14.0 observé sur Windows), Node 24 LTS également autorisé. Remotion 4.0.548, tous les paquets officiels alignés, React 19, TypeScript 5.9, ESLint 9, Vitest 4, Prettier 3. Les plages sont candidates; npm doit résoudre et verrouiller réellement. Le registre npm est inaccessible depuis le terminal de livraison (EAI_AGAIN). Aucun verrou fictif.

## Windows
Synchroniser main avant extraction. Vérifier l'espace disque. Dans remotion_engine :
```powershell
node --version
npm --version
npm install
npm run typecheck
npm run lint
npm run format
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

Statut WAITING_LOCAL_VALIDATION. Aucun MP4 Remotion encore généré. Ne pas publier avant tests bloquants réussis.
