# Atelier DS3231 : profils de rendu

Depuis la racine, mesurer d'abord :

```powershell
powershell -ExecutionPolicy Bypass -File blender_engine/render_workshop.ps1 -Profile draft -Benchmark
```

Le benchmark rend quatre images et exclut la première (initialisation) de son estimation. Puis produire la vidéo complète :

```powershell
powershell -ExecutionPolicy Bypass -File blender_engine/render_workshop.ps1 -Profile draft
```

draft : 540x960, 8 samples, 675 images distinctes à 15 fps, doublées à 30 fps pour le montage.
fast : 1080x1920, 16 samples, 1350 images.
quality : 1080x1920, 64 samples, 1350 images.

Le montage Remotion final reste 1080x1920, 45 secondes, 30 fps, même en draft (images 3D agrandies).
Les profils utilisent des dossiers distincts. Les images existantes ne sont pas écrasées lors du rendu d'animation. Pour régénérer après modification de la scène, renommer ou supprimer manuellement le dossier du profil concerné. Les anciens PNG à la racine de build/ds3231_3d sont conservés et ne sont pas utilisés.

Le script assemble les PNG, copie la couche 3D dans Remotion et exporte out/ds3231-workshop.mp4.
Les timings réels dépendent du matériel. Les profils rapides réduisent la précision des ombres et l'anticrénelage.

## Reprise sans Blender

Si toutes les images ont été générées mais que FFmpeg ou Remotion échoue :

```powershell
powershell -ExecutionPolicy Bypass -File blender_engine/render_workshop.ps1 -Profile draft -SkipBlender
```

L'encodeur lit les PNG dans l'ordre via image2pipe, impose la cadence source (15 ou 30 fps), puis valide avec ffprobe la durée de 45 secondes, les 1350 images, la résolution et les 30 fps avant de remplacer le MP4. Les PNG existants ne sont pas modifiés. Python et ffprobe doivent être disponibles dans le PATH.
