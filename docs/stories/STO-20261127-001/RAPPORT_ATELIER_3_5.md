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

## Textes en motion design qui passent (demandes du 03/12)

- **Pas de sous-titres** (retirés à la demande de l'utilisateur). À la place, quand la voix prononce un mot clé
  (M-Pesa, Vodafone, Safaricom, Kenya, un chiffre, « agents », « boutiques », « téléphone »…), ce mot passe en grand
  à l'écran pendant 1,6 à 2,4 s, puis l'image du plan revient. À défaut de mot clé, le texte est un mot plein du
  moment (au moins 7 lettres).
- **Quatre styles en alternance** :
  - frappe au clavier avec curseur orange ;
  - mot qui traverse l'écran avec deux échos en contour ;
  - révélation lettre par lettre sur fond dégradé orange ;
  - lettres qui tombent en rebond.
  - Entrée et sortie en volet, avec un son de passage et des touches de clavier pour la frappe.
- **Règles de placement** :
  - au moins 1,6 s d'image en début de plan et 2 s entre deux textes ;
  - le plan final (vidéo de Kinshasa) est laissé tel quel ;
  - 43 textes en tout (`research/production/3_5/textes_motion.py` → `textes_motion.json`).
- **Calage** : les instants viennent de l'alignement mot à mot de la voix sur le script verrouillé (`sous_titres.py`,
  qui ne sert plus qu'au calage).
- **Aucune image figée** : la caméra change de cadrage toutes les 3 s (zoom et décalage glissés en douceur).
- **Logo** : il passe en noir pendant les textes animés, qui ont un fond clair ou orange.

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

## Musique de fond (demande du 03/12)

- **Origine** : composition originale, synthétisée par `research/production/3_5/musique.py`. Pas de banque de
  sons, pas de service payant, pas de droit tiers.
- **Style** : explainer calme, la mineur, 96 BPM, grille Am – F – C – G. Instruments : nappe, basse ronde, arpège
  « pluck », batterie légère.
- **Intensité calée sur le récit** :
  - SEQ-01 : nappe et arpège clairsemé ;
  - SEQ-02 à SEQ-05 : groove léger ;
  - SEQ-06 à SEQ-08 : plus pleine, c'est la croissance de M-Pesa ;
  - pause muette SC-38 : silence ;
  - SEQ-09 : groove léger ;
  - SEQ-10 : plus calme, avec fondu final.
- **Niveau** : environ −32 dB RMS, soit à peu près 11 dB sous la voix. Elle s'atténue encore pendant que la voix
  parle (compression déclenchée par la voix). La voix elle-même n'est pas traitée.

## Charte de marque (03/12)

- **Logo** : le logo fixe est remplacé par le filigrane animé de l'utilisateur, incrusté en haut à gauche. Il est
  blanc sur les photos et les vidéos, noir sur les fonds clairs.
- **Fin** : la vidéo se termine par la carte slogan « INNOVER · CRÉER · IMPACTER » (5,5 s). Durée totale :
  328,2 s.
- **Logos** : les 4 logos renvoyés sont identiques à ceux déjà présents dans `brand/originals` (comparaison au
  pixel). Les 3 animations sont rangées dans `brand/animations/`, avec un manifeste et leur empreinte SHA-256.
- **Prochaines vidéos** : les règles fixes sont dans `docs/CHARTE_MONTAGE_LUKOJI.md`.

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
