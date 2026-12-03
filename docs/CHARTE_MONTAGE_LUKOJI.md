# Charte de montage LUKOJI — règles fixes pour toutes les vidéos

Validée par l'utilisateur le 03/12/2026, après le pilote M-Pesa (montage v3). Ces règles s'appliquent à chaque
nouvelle vidéo longue de la chaîne. Elles ne se modifient que sur demande explicite de l'utilisateur.

## Ce qui reste identique d'une vidéo à l'autre

| Élément | Règle | Source |
|---|---|---|
| Logo | Filigrane animé en haut à gauche : le symbole se dessine au début, puis « LUKOJI » reste. Blanc sur les photos, les vidéos et les fonds sombres ; noir sur les fonds clairs. | `brand/animations/filigrane_anime_fond_vert_720x240.mp4`, fond vert incrusté |
| Fin de vidéo | Chaque vidéo se termine par la carte slogan « INNOVER · CRÉER · IMPACTER » (5,5 s). | `brand/animations/intro_slogan_1920x1080.mp4` ; format vertical : `intro_slogan_vertical_1080x1920.mp4` |
| Typographie | Archivo Black (titres, chiffres, textes animés) et IBM Plex Mono (légendes, sources). | `brand/fonts/` |
| Thème | « chaine » : fond clair tramé de points, accent dégradé jaune → orange (#FFD23F → #FF5A00), encre #0B0B0B. | `render_plans.mjs` |
| Cartes de pays | Style inchangé. Le contour du pays se dessine trait par trait, puis le pays se remplit du dégradé, cerné de noir. Le drapeau du pays arrive en rebond puis flotte. Une ligne de repère se trace vers le lieu, puis coule en continu. | `moteur_anim.js` ; drapeaux flag-icons (MIT) |
| Animation | Aucune image fixe pendant la voix. Les textes apparaissent mot à mot, les chiffres défilent, les dessins se tracent, les photos zooment lentement (Ken Burns). Le cadrage change toutes les 3 s. | `moteur_anim.js` |
| Textes qui passent | Mots clés de la voix off en motion design, environ 2 s chacun, en alternance de styles : frappe, passage, fond orange, chute. Pas de sous-titres. | `research/production/3_5/textes_motion.py` |
| Son | La voix off reçue est posée telle quelle : ni coupe, ni vitesse, ni gain. Les effets sonores et la musique de fond sont originaux (synthétisés, sans droits tiers) et s'atténuent sous la voix. | `build_montage_v3.py`, `musique.py` |

## Ce qui change à chaque vidéo

- **Voix off** : fournie par l'utilisateur, puis calée mot à mot sur le script verrouillé (atelier 3.3).
- **Vidéos de référence en motion design** : l'utilisateur les envoie avec la voix off. On adapte leurs effets
  (textes, transitions, éléments graphiques) au montage de l'épisode, sans copier de marque ni de contenu
  protégé, et en gardant tout ce qui est fixé plus haut.
- **Photos et vidéos d'illustration** : leur source et leur licence sont à confirmer avant toute publication.

## Interdits permanents

- Aucune publication sans autorisation explicite de l'utilisateur.
- Aucun service payant.
- Aucune image générée par IA.
- Aucune modification des livrables verrouillés.
- Aucune modification de la voix off.
