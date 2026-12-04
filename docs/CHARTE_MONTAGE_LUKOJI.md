# Charte de montage LUKOJI — règles fixes pour toutes les vidéos

Validée par l'utilisateur le 03/12/2026, après le pilote M-Pesa (montage v3). Ces règles s'appliquent à chaque
nouvelle vidéo de la chaîne, longue ou courte (Shorts compris). Elles ne se modifient que sur demande explicite de l'utilisateur.

## Ce qui reste identique d'une vidéo à l'autre

| Élément | Règle | Source |
|---|---|---|
| Logo | **Toujours présent, sur toutes les vidéos (longues et courtes), en haut à gauche, dès la première image et jusqu'à la carte slogan** (règle de l'utilisateur du 04/12/2026). Filigrane animé : le symbole se dessine au début, puis « LUKOJI » reste. Blanc sur les photos, les vidéos et les fonds sombres ; noir sur les fonds clairs. | `brand/animations/filigrane_anime_fond_vert_720x240.mp4`, fond vert incrusté |
| Fin de vidéo | Chaque vidéo se termine par la carte slogan « INNOVER · CRÉER · IMPACTER » (5,5 s). | `brand/animations/intro_slogan_1920x1080.mp4` ; format vertical : `intro_slogan_vertical_1080x1920.mp4` |
| Typographie | Archivo Black (titres, chiffres, textes animés) et IBM Plex Mono (légendes, sources). | `brand/fonts/` |
| Thème | « chaine » : fond clair tramé de points, accent dégradé jaune → orange (#FFD23F → #FF5A00), encre #0B0B0B. | `render_plans.mjs` |
| Cartes de pays | **Style fixe pour toutes les vidéos, longues et courtes (règle de l'utilisateur du 04/12/2026), quel que soit le montage.** C'est le style du pilote M-Pesa, thème « chaine » : pays voisins en aplat gris clair #E2E1DC, frontières #BDBDBD; pays mis en avant : dégradé #FFD23F → #FF5A00, cerné de noir 3,5 px ; le contour se dessine trait par trait, puis le pays se remplit et « respire »; pays secondaires : aplat jaune ou orange cerné de noir; lieux : **le symbole LUKOJI (drapeau sur sa hampe, SVG officiel, géométrie intacte, trait noir, léger halo blanc pour la lisibilité) est « planté » sur le lieu** (règle de l'utilisateur du 04/12/2026) : il tombe, se plante avec un rebond, une onde part du sol (jaune pour le lieu important), le trait se dessine, puis il oscille doucement ; caméra en lent zoom vers le lieu montré ; noms en IBM Plex Mono, encre #0B0B0B; trajets : trait noir qui se trace puis coule; drapeau flag-icons qui arrive en rebond puis flotte. | Module commun obligatoire : `research/production/commun/cartes_lukoji.mjs` (tracés) et `research/production/commun/carte_lukoji.js` (rendu et animation). Ne pas redessiner les cartes autrement. |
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
