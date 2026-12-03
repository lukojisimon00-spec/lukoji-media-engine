# Rapport — Atelier 3.2 : plans graphiques et cahier de la voix off

`STO-20261127-001` · « Quand les clients ont changé le produit » · 03/12/2026 · statut du projet : **`ready_for_phase3`** (inchangé)

**Hors périmètre** : script v21, structure v6, storyboard v10, validations et verrou **non modifiés** (empreintes contrôlées à chaque génération). Aucune image générée par IA, aucun audio, aucun montage, aucune publication, aucune dépense.

## Ce qui est fabriqué

**33 plans graphiques** du storyboard v10, en **images-clés PNG 1920×1080** (état final de chaque plan), chacun en deux thèmes :

| Thème | Usage | Style |
|---|---|---|
| `sombre` | **Conforme au storyboard verrouillé** | aplats #555555 sur noir, chiffres en jaune |
| `chaine` | **Aligné sur la chaîne YouTube LUKOJI** (vidéo Masiyiwa/Econet) | fond clair #F6F6F3 tramé de points, pays en dégradé jaune→orange cerné de noir, chiffres en noir |

Par type :
- **Cartes** (SC-01, 05, 09, 13, 14, 29, 48, 49) : frontières Natural Earth 1:50m (domaine public, via world-atlas 2.0.2), projection Mercator, Nairobi et Thika positionnées par coordonnées.
- **Graphiques** (SC-06, 28, 31, 32, 35, 39, 41) : même gabarit de barre pour SC-06, SC-31 et SC-32 (exigence de continuité du storyboard).
- **Infographies et typographies** (SC-04, 07, 16, 22, 23, 26, 27, 33, 34, 36, 37, 43, 44, 45, 46).
- **Dessins au trait** (SC-01 autocar, SC-12 microcrédit, SC-19 billets→SMS→SIM, SC-20 kiosque), avec la mention ILLUSTRATION.

Tous les textes à l'écran sont **repris tels quels** du storyboard (contrôlé par test). Seules exceptions, prises dans la description du plan : le sous-titre de SC-28, ainsi que « 7 % », « 44,2 % », « M-PESA », « 2008 » et « 2014 », qui figurent tous dans le storyboard.

## Votre vidéo de référence

J'ai examiné la miniature et trois images extraites par YouTube de votre vidéo « Il a commencé avec 75 $… ». Le téléchargement complet de la vidéo m'a été refusé par la sécurité de la session.

Constats :
1. **Logo LUKOJI en haut à gauche.** La configuration du moteur (`config/brand.toml`, `[watermark.layouts.horizontal]`) le plaçait d'abord en haut à droite ; l'ordre est désormais **haut gauche, puis haut droit**. Tous les plans laissent ce coin libre (contrôle automatique).
2. **Cartes claires**, avec le pays mis en avant en dégradé jaune→orange et contour noir : c'est le thème `chaine`.
3. **Sous-titres dynamiques** en Archivo Black noir, en haut à gauche sous le logo : ils relèvent du montage. À prévoir à l'atelier de montage, avec la voix off réelle.

**Décision attendue** : le storyboard verrouillé décrit des cartes sombres, alors que la chaîne utilise des cartes claires.
- Choisir `chaine` n'est qu'un changement de **style**, sans effet sur les faits, les textes ni le découpage.
- Il vous suffit de l'indiquer, et je le consignerai au registre des décisions.

## Contrôles

- **Cadrage** : 66 rendus, **0 alerte**. Aucun texte dans la zone du logo (haut gauche), dans la réserve en bas à droite ni hors de la zone sûre (marges 96/54/96/150).
- **Notes de fabrication** à relire (`research/production/3_2/registre_plans.md`) :
  - les fils de SC-14 et SC-48 et les points d'agents de SC-33 sont **illustratifs**, et non des données ;
  - SC-32 hachure toute la barre, pour ne suggérer aucune proportion ;
  - le montant dans la SIM de SC-19 est figuré par des tirets, pour n'inventer aucun chiffre ;
  - la main de SC-20 n'est pas dessinée.
- **Tests** : `tests/test_production_3_2.py` (4 tests) vérifie :
  - le storyboard identique au verrou et les textes à l'écran inchangés ;
  - le format PNG 1920×1080 et l'empreinte de chaque rendu ;
  - l'absence d'alerte de cadrage ;
  - l'absence de tout chiffre ajouté ;
  - le cahier de voix off fidèle au script verrouillé.

## Voix off

`docs/stories/STO-20261127-001/CAHIER_VOIX_OFF.md` contient :
- le **texte exact** des 10 séquences, avec leur découpage par plan ;
- une durée cible par séquence : **984 mots à 150 mots/min, soit environ 394 s de parole** ;
- les consignes de ton et la prononciation des chiffres et des noms ;
- le **format de livraison** : `VO_SEQ-01.wav` … `VO_SEQ-10.wav`, en WAV 48 kHz, 24 bits, mono.

## Reste à faire (ateliers suivants)

1. **Animation des plans**, selon le mouvement décrit pour chaque scène (`mouvement_a_animer` dans le registre).
2. **Voix off** : dès réception de vos fichiers, je cale les durées réelles et je contrôle l'écart avec le storyboard.
3. Toujours en attente depuis l'atelier 3.1 :
   - photos R04, R06 et R11 à télécharger (`telecharger_photos.sh`) ;
   - inserts SC-03 et SC-18 à tourner ;
   - capture humaine de R31 ;
   - sons et musique.
