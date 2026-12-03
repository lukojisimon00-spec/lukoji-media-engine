# Atelier 3.5 — Montage v3 : motion design et effets sonores

Demande (03/12/2026) : « Je ne veux pas des images fixes. Je veux des animations, que ce soit sur les textes et des
images […] et intégrer des effets sonores qui collent directement au montage. »

## Ce qui change par rapport au montage v2

| | v2 | v3 |
|---|---|---|
| Plans graphiques | image fixe + léger zoom | animés image par image (30 i/s) |
| Textes | posés d'un bloc | apparition mot à mot (flou → net, légère montée) ; titres courts lettre à lettre |
| Chiffres | fixes | compteur qui défile jusqu'à la valeur (format français) |
| Cartes | fixes | pays en fond qui apparaissent, pays mis en avant qui surgissent avec rebond |
| Dessins au trait, fils, flèches | fixes | se tracent progressivement |
| Points, cases, barres | fixes | « pop » avec rebond, cascade, croissance |
| Documents (captures) | fixes | glissent et apparaissent, puis avancent lentement |
| Photos | fixes | lent zoom + panoramique (Ken Burns) |
| SC-01 | autocar posé | l'autocar roule sur la route pendant que le tracé se dessine |
| Pays mis en avant | aplat fixe | le contour se dessine trait par trait, puis le pays se remplit (dégradé) |
| Drapeaux (demande du 03/12) | — | drapeau du pays à chaque carte : Kenya (SC-01, 05, 09, 13, 14, 48), RD Congo (SC-49), les 7 pays Vodafone avec leur nom (SC-29) ; arrivée en rebond puis léger flottement |
| Lignes de repère | — | ligne qui se trace du nom vers le pays puis « coule » en continu (SC-01, SC-05, SC-29) |
| Caméra | zoom ffmpeg | léger travelling avant continu sur chaque plan |
| Son | voix seule | voix + effets sonores calés sur les animations |

Références suivies : vidéos explicatives YouTube (arcs, cartes qui apparaissent), publicité LangEase (mots
qui apparaissent un par un avec flou, compteur), démo SKUVE (frappe, éléments qui flottent).

## Textes de la voix off et cadrage toutes les 3 s (demande du 03/12)

- **Textes qui déroulent** : les mots de la voix off s'affichent au moment où ils sont prononcés, sur une carte
  blanche en bas de l'image. La carte s'agrandit mot par mot (montée, flou → net) et le mot en cours est surligné
  en jaune-orange.
  - Le texte est celui du script verrouillé, avec les chiffres écrits en chiffres. Il est calé mot à mot sur la
    voix reçue (`research/production/3_5/sous_titres.py` → `sous_titres.json`).
  - Les mots sont regroupés en phrases d'une ligne (6 mots ou 34 caractères au plus, coupure sur la ponctuation
    et les pauses).
- **Aucune image figée** : la caméra change de cadrage toutes les 3 s (zoom et décalage glissés en douceur), en
  plus des animations propres à chaque plan.

## Effets sonores

- Synthétisés par le script (numpy). Ils ne viennent d'aucune banque de sons et n'ont donc aucun droit tiers.
- Whoosh à chaque changement de plan.
- Petit « pop » quand un texte apparaît.
- Tic-tac de compteur, puis « ding » quand le chiffre arrive.
- Souffle quand un trait se dessine.
- Coup sourd quand un pays surgit.
- Bruit de papier quand un document glisse.
- Effets liés au récit :
  - notification SMS sur SC-03 et SC-19 ;
  - billets sur SC-18 ;
  - impact grave sur SC-04, SC-28 et SC-37.
- Au plus 3 effets d'animation par plan, pour ne pas saturer l'écoute.
- Crête des effets à −20 dBFS (baissée de 3 dB le 03/12 pour éviter l’écrêtage), sous la voix. La liste complète des effets avec leurs instants est dans
  `research/production/3_5/montage_v3.json`.

## Ce qui ne change pas

- **Voix off :** le fichier reçu est posé à t = 0, sans coupe, sans changement de vitesse et à gain 1.
- **Timeline :** identique au v2 (`research/production/3_4/montage.json`), contrôlée par le test.
- **Verrou :** contrôlé avant le rendu. Les textes à l'écran restent ceux du storyboard v10.
- **Thème :** « chaine », avec le logo en haut à gauche.

Drapeaux : jeu « flag-icons » 7.6.0 (licence MIT ; les drapeaux nationaux sont des emblèmes publics), installé
dans `research/production/3_2/outils/node_modules`.

## Fichiers

- `research/production/3_2/outils/moteur_anim.js` : moteur d'animation déterministe. `LK.render(t)` calcule
  l'état exact du plan à l'instant t.
- `research/production/3_2/outils/render_plans.mjs` : mode `ANIM` (rendu image par image, plans répartis entre
  4 processus).
- `research/production/3_5/build_montage_v3.py` : rendu animé, clips, effets sonores, mixage et assemblage.
- `research/production/3_5/rendu/MPESA_montage_v3.mp4` : non versionné (trop lourd), à régénérer avec le
  script.
- `tests/test_production_3_5.py`.

## Restent à valider avant publication

- Licences des photos et vidéos fournies : la mention « SOURCE À CONFIRMER » est toujours à l'écran.
- Mention SC-50 « IMAGES : LUKOJI · KINSHASA · 2026 ».
- Musique de fond : non ajoutée, en attente de demande.
- Validation humaine finale. Aucune publication sans autorisation explicite.
