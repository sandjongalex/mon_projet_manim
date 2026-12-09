# Atelier 3D DS3231 — premier pilote

Blender 4.5 LTS, Python embarqué. Modèles procéduraux originaux et simplifiés
(Arduino Uno, DS3231), non issus de CAD constructeur. Les prises et positions
des broches ne sont pas des références mécaniques exactes. Ne pas utiliser
comme plan de fabrication. Pas de photographies tierces intégrées.

Depuis la racine du dépôt :

```powershell
blender --background --python-exit-code 1 --python blender_engine/ds3231_workshop.py -- --mode build
blender --background --python-exit-code 1 --python blender_engine/ds3231_workshop.py -- --mode preview
```

Ouvrir build/ds3231_3d/workshop.blend dans Blender, passer en vue caméra
(Numpad 0) et lire la timeline. Les six PNG preview permettent de valider
le cadrage et les matériaux avant un rendu long.

Rendu complet en 1350 PNG et conversion MP4 :

```powershell
blender --background --python-exit-code 1 --python blender_engine/ds3231_workshop.py -- --mode render
ffmpeg -framerate 30 -i build/ds3231_3d/frame_%04d.png -c:v libx264 -pix_fmt yuv420p build/ds3231_3d/workshop.mp4
```

Ce premier atelier fournit la couche 3D. Les textes, heures et CTA seront
superposés dans Remotion; la vidéo 3D seule ne constitue pas encore le montage
pédagogique final. La recette Blender doit être réalisée sur la machine cible.
