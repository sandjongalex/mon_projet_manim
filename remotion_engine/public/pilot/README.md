# Photos du pilote DS3231

Les photographies sont téléchargées automatiquement avant le rendu avec `npm run assets:pilot`. Elles ne sont pas versionnées dans Git : elles sont placées dans `public/pilot/` et régénérées à la demande. Le manifeste de téléchargement imprime le SHA-256, la taille, la provenance et la licence de chaque image.

## Sources et licences

- Arduino Uno R3 avec ATmega328P — HonCode, Wikimedia Commons, CC0 1.0 : https://commons.wikimedia.org/wiki/File:Arduino_Uno_Rev3_with_Atmega328P.jpg
- Module RTC DS3231 — Suyash.dwivedi, Wikimedia Commons, CC BY-SA 4.0 : https://commons.wikimedia.org/wiki/File:DS3231_based_RTC_module.jpg
- Pile lithium CR2032 — Krzysztof Woźnica (KyloDee), Wikimedia Commons, domaine public par déclaration de l'auteur : https://commons.wikimedia.org/wiki/File:Battery-lithium-cr2032.jpg
- Arduino avec breadboard — Matteog2002, Wikimedia Commons, CC BY-SA 4.0 : https://commons.wikimedia.org/wiki/File:Arduino_con_breadboard.jpg
- Fils jumper — oomlout, Wikimedia Commons, CC BY-SA 2.0 : https://commons.wikimedia.org/wiki/File:JUMP-01_(14151979030).jpg

## Utilisation dans la vidéo

- Arduino Uno : plan d'introduction et contexte matériel.
- DS3231 : présentation du module RTC.
- CR2032 : scène de maintien de l'heure hors alimentation.
- Arduino + breadboard : scène de câblage.
- Fils jumper : plan de détail pendant l'explication des connexions.

Respecter les conditions d'attribution et de partage à l'identique des licences CC BY-SA lors de toute redistribution. Le montage vidéo est une adaptation audiovisuelle; vérifier les obligations de licence et les crédits dans le générique ou la description de publication avant diffusion commerciale.

Le script vérifie le statut HTTP, le type MIME, une taille plausible et affiche le SHA-256. Si une source change ou devient indisponible, le rendu échoue explicitement au lieu d'utiliser silencieusement un visuel de remplacement.
