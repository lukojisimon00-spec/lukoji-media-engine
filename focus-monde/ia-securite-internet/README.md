# FOCUS MONDE — « L'IA peut-elle menacer Internet ? »

*L'actualité, au-delà des titres.*

Ce dossier contient le projet complet du documentaire : la voix off d'origine, l'analyse, le découpage, le moteur de rendu,
la musique et les effets originaux, les visuels sourcés et les exports. Tout est en Python, FFmpeg et Whisper, sans
service payant. Chaque image du film est calculée par le code. Il n'y a pas de logiciel de montage propriétaire à ouvrir.

## Livrables

| Livrable | Fichier |
|---|---|
| Vidéo finale 1920×1080, 30 i/s, H.264 + AAC | `exports/focus_monde_ia_securite_internet.mp4` |
| Aperçu léger (960×540) | `exports/apercu_540p.mp4` |
| Miniature YouTube | `exports/miniature_youtube.jpg` (1280×720) et `exports/miniature_youtube_1920x1080.png` |
| Sources et licences des visuels | `SOURCES-VISUELS.md` |
| Photos téléchargées | `ressources/images/` (métadonnées : `ressources/manifeste_visuels.json`) |
| Séquences vidéo (NASA, domaine public) | `ressources/videos/` |

Si la vidéo finale dépasse 100 Mo, elle n'est pas versionnée dans Git (limite GitHub). Elle se régénère avec les
commandes ci-dessous.

## Organisation

```
audio/        voix_off.wav (fichier fourni, intact) · musique_originale · effets · mixage_final
analyse/      transcription Whisper (mots horodatés), requêtes de recherche d'images, journal de téléchargement
scripts/      transcrire.py · commons.py · telecharger.py · musique.py · sources_visuels.py
src/          montage.py   ← LE fichier à modifier : découpage plan par plan
              rendu.py     moteur : assemble les plans, transitions, textes, export
              fm_edito.py  textes éditoriaux animés (centre, gauche/droite, carte, graisse, date)
              fm_style.py  charte (couleurs, polices, titres, capsules, filets)
              fm_visuels.py photos (travelling), cadres arrondis, mosaïques, vidéo
              fm_globe.py  globe 3D, cartes (Natural Earth), arcs, cadenas
              fm_anims.py  animations originales (chiffrement, IA, quantique, post-quantique…)
              audio.py     effets sonores + mixage (ducking de la musique sous la voix, −14 LUFS)
              miniature.py miniature YouTube
ressources/   images, vidéos, cartes, polices (toutes sous licence libre)
exports/      fichiers finaux
rendu/        fichiers intermédiaires (ignorés par Git)
```

## Installation

```bash
sudo apt install ffmpeg imagemagick
pip install numpy scipy opencv-python-headless pillow faster-whisper
```

## Modifier le film

Tout le découpage est dans **`src/montage.py`**, dans la liste `PLANS`. Chaque plan a un début et une fin en secondes,
calés sur la voix off (voir `analyse/transcription.log`).

```python
# photo avec travelling : zoom 1.0 -> 1.12, du point (0.5, 0.45) de l'image
P(71.6, 77.0, "paiement_sans_contact", 1.0, 1.12, (0.5, 0.45), cadre=True, pos=0.66, lieu="…"),
# animation originale
A(25.5, 27.2, "ia", textes=[dict(type="edito", style="poids", t=25.55, fin=27.3, txt="L'INTELLIGENCE\n*ARTIFICIELLE*")]),
# texte éditorial à gauche, révélé par masque, avec surtitre or
dict(type="edito", style="gauche", t=78.3, fin=84.1, txt="LE CHIFFREMENT\n*NUMÉRIQUE*", sur="La cryptographie")
```

- **Changer une image** : déposez `ressources/images/mon_image.jpg` et remplacez son identifiant dans le plan.
  Ajoutez sa source dans `ressources/manifeste_visuels.json` pour que le crédit s'affiche et figure dans
  `SOURCES-VISUELS.md`.
- **Textes à l'écran** : le film n'a **aucun sous-titre**. Seuls des textes éditoriaux courts apparaissent, au moment
  où l'idée est dite. La clé `textes` accepte :
  - `edito`, avec `style` = `centre` (zoom lent), `gauche` ou `droite` (lignes révélées par masque, voile latéral),
    `carte` (carte d'information qui glisse, avec option `chiffre` pour un compteur animé), `poids` (passage d'une
    graisse fine à une graisse noire) ou `date` (chiffres qui défilent) ;
  - `titre` (révélé mot à mot), `mots`, `liste` et `chapitre`.

  Les `*mots entre astérisques*` s'affichent en or champagne. N'utilisez un chiffre que s'il est vérifié.
- **Transitions** : `transition="fondu"` (par défaut), `"noir"` (passage au bleu nuit, avec souffle et impact sonores)
  ou `"coupe"`.
- **Charte** : les couleurs et les polices sont en tête de `src/fm_style.py`. Les grands titres sont en Montserrat et les
  textes secondaires en Inter.

Pour vérifier une modification sans tout rendre, calculez des images fixes :

```bash
python3 src/rendu.py images 28.6,74,253        # -> rendu/controle/t0028.60.jpg …
python3 src/rendu.py video --de 60 --a 90      # extrait vidéo muet
```

## Réexporter

```bash
cd focus-monde/ia-securite-internet
# 1. (seulement si la voix off change) transcription
python3 scripts/transcrire.py audio/voix_off.wav analyse/transcription.json
# 2. musique originale + effets + mixage (−14 LUFS, crête −1,5 dBTP)
ffmpeg -i audio/musique_originale.flac audio/musique_originale.wav   # ou : python3 scripts/musique.py audio/musique_originale.wav 641.5
python3 src/audio.py
# 3. image : environ 25 min sur 4 cœurs
python3 src/rendu.py video --travaux 4                            # -> rendu/video_sans_son.mp4
# 4. assemblage final (vidéo copiée sans réencodage + audio AAC)
ffmpeg -i rendu/video_sans_son.mp4 -i audio/mixage_final.wav -map 0:v -map 1:a \
       -c:v copy -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest \
       exports/focus_monde_ia_securite_internet.mp4
# 5. aperçu, miniature, sources
ffmpeg -i exports/focus_monde_ia_securite_internet.mp4 -vf scale=960:540 -c:v libx264 -crf 26 \
       -c:a aac -b:a 128k exports/apercu_540p.mp4
python3 src/miniature.py
python3 scripts/sources_visuels.py
```

Si un fichier image est absent (par exemple un téléchargement Wikimedia qui a échoué), le rendu ne s'arrête pas. Il
utilise une image de remplacement listée dans `SUBSTITUTS` (`montage.py`) ou, à défaut, une animation de globe. Chaque
substitution s'affiche dans la console et est consignée dans `SOURCES-VISUELS.md`. Pour réessayer les images
manquantes, lancez `python3 scripts/telecharger.py`, qui ignore les fichiers déjà présents.

## Principes éditoriaux

- La voix off fournie est utilisée telle quelle. Elle n'est ni coupée, ni accélérée, ni réécrite.
- Aucun sous-titre et aucune transcription à l'écran : la transcription Whisper (`analyse/`) sert uniquement à caler
  le montage sur la voix.
- Les photos sont réelles et sous licence libre, et leur source est vérifiée. Aucune n'est présentée comme une image
  de l'annonce elle-même. Les schémas et les animations portent la mention « ILLUSTRATION ».
- Aucune statistique n'est inventée. Les cartes utilisent des frontières (Natural Earth) et des coordonnées de villes
  réelles.
- Les ordinateurs quantiques sont présentés comme une menace **à terme**, conformément à la narration.
