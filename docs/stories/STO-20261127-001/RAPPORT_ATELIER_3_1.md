# Rapport — Atelier 3.1 : ressources documentaires

`STO-20261127-001` · « Quand les clients ont changé le produit » · 27/11/2026 · statut du projet : **`ready_for_phase3`** (inchangé)

**Hors périmètre de l'atelier** : aucune modification du script v21, de la structure v6 ou du storyboard v10, ni des validations ou du verrou (le storyboard est contrôlé par empreinte à chaque génération des registres). Aucune image ni aucun audio générés, aucun rendu, aucun montage, aucune publication. Aucune protection contournée. Ateliers 3.2 à 3.5 non commencés.

## Méthode

- **Documents** : les sites des sources ne sont pas joignables depuis cette session. Ils ont été collectés par une session dédiée de l'environnement « LUKOJI Fact-check » (curl, pdftotext/pdftoppm, Playwright/Chromium). Celle-ci n'a ajouté que des fichiers sous `research/production/3_1/collecte/` (commit `4c5d237`, fusion `4e2f430`).
- **Contrôle** : j'ai vérifié que la collecte ne touche aucun autre fichier, et inspecté visuellement plusieurs captures (FinAccess 2006, Vodafone 2017, Safaricom, FinAccess 2019) : elles sont fidèles aux citations relevées.
- **Originaux** : ils sont téléchargés hors dépôt et identifiés par URL, SHA-256 et taille. **Aucun PDF ni texte intégral** n'est versé, conformément à la règle du projet sur les œuvres de tiers.

## Ce qui a été obtenu

| ID | Document | Statut | Captures | Scènes | Licence ou conditions trouvées dans la source |
|---|---|---|---|---|---|
| R26 | FinAccess 2006 (44 p.) | **obtenu** | tableau 8.5 « Through a bus or matatu company » ; page de titre | SC-02 | aucune licence ; clause de non-responsabilité (p. 2) |
| R27 | FinAccess 2019 (76 p.) | **obtenu** | 82,9 % / 26,7 % (p. 7) ; tableau 2.1 (p. 17) ; couverture | SC-31, SC-06 | « © finacess, 2019 » ; pas de licence explicite |
| R29 | Hughes & Lonie 2007 (19 p.) | **obtenu avec réserve** | page de titre (titre, auteurs, © 2007) ; p. 67, 72, 74, 76 | SC-10 | « © 2007 Nick Hughes and Susie Lonie » ; copie hébergée par l'Université de Zurich. La page éditeur (MIT) est inaccessible : DOI `10.1162/itgg.2007.2.1-2.63` relevé chez RePEc, non vérifié chez l'éditeur |
| R12 | Vodafone 2017 | **obtenu** | en-tête et date ; signature de Michael Joseph ; subvention du DFID ; « So we took a chance… » ; « ‘mom and pop’ stores » ; « bus driver » | SC-01, SC-08, SC-11, SC-15, SC-21 | « © 2026 Vodafone Group », renvoi aux Terms and Conditions |
| R24 | Vodafone 2022 | **obtenu** | en-tête et date ; « 51 million customers across seven countries » ; liste des pays des 600 000 agents | SC-07, SC-29, SC-30 | « © 2026 Vodafone Group » |
| R30 | The Star, 17/11/2020 | **obtenu** | rubrique, titre, date ; première phrase | SC-42 | « © 2026 The Star Kenya » ; rubrique Opinion/Columnists |
| R31 | Safaricom, résultats FY25 | **obtenu avec réserve** | titre et date ; phrase « contributing 44.2% of Kenya’s service revenue » | SC-41 | aucune mention ; **URL exacte retrouvée** : `https://www.safaricom.co.ke/media-center-landing/press-releases/safaricoms-revenue-tops-3-billion-dollars-a-first-in-the-region-as-the-transition-to-become-a-purpose-led-technology-pays-off`. Le navigateur headless reçoit un 403 : les captures sont un **rendu local** du HTML obtenu par curl, dont la mise en forme peut différer de la page publique ; PDF en 403 |
| R32 | FSD Kenya, Digital credit audit report (32 p.) | **obtenu** | couverture ; « approximately 110 mobile apps » (p. 13) | SC-44 | aucune mention |

**27 captures PNG** au total : 23 extraits recadrés en 200 dpi ou en ×2 pour le web, et 4 vignettes de repérage en 72 dpi. Les pages et les citations exactes sont dans `registres/pages_pertinentes.md`.

**Photographies** (métadonnées de licence relues via l'API Commons) :

| ID | Crédit à afficher | Licence | Dimensions | 1080p | Fichier |
|---|---|---|---|---|---|
| R04 | Photo : Realt0n12 / Wikimedia Commons | CC BY-SA 3.0 | 2272×1704 | OK en plan large ; le recadrage serré de SC-17 réduit la définition : à contrôler | **à télécharger** |
| R06 | Photo : DEMOSH from Nairobi, Kenya / Wikimedia Commons | CC BY 2.0 | **336×504** | **insuffisante en plein cadre** : à utiliser en encadré ou en format réduit | **à télécharger** |
| R11 | Photo : Antoine Moens de Hase / Wikimedia Commons | CC BY 2.0 (relevée en phase 2, **non relue** en 3.1) | inconnue | inconnue | **à télécharger** |

## Ce qui reste inaccessible

- **Fichiers originaux des photos R04, R06 et R11** : Wikimedia renvoie HTTP 429 (limitation de débit) depuis l'environnement de l'agent. Trois tentatives espacées ont échoué, puis j'ai arrêté. `photos/telecharger_photos.sh` les télécharge en contrôlant l'empreinte SHA-1, à lancer depuis un poste non limité.
- **Métadonnées de R11** : non relues (HTTP 429). Celles de la phase 2 restent la seule preuve.
- **R14 (OpenEdition)** : page anti-robots « Anubis », une seule tentative. La ressource n'est **plus utilisée** par le storyboard v10 (référence typographique en SC-45).
- **Page éditeur de Hughes & Lonie** (MIT Press) : 403.
- **PDF du communiqué Safaricom** : 403.
- **Non obtenues depuis la phase 2** (substituts prévus par le storyboard) : articles d'Agence Ecofin (SC-23 en typographie), archives d'avant 2007, prototype de Thika, rue de Kinshasa avec argent mobile.

## Ressources prêtes à utiliser

| État des 50 scènes (`registres/etat_par_scene.md`) | Nb | Scènes |
|---|---|---|
| **Prêtes** (capture obtenue, ou noir) | 8 | SC-02, 08, 10, 11, 15, 30, 38, 42 |
| **Photo à télécharger** (licence et empreinte relevées ; R11 à reconfirmer) | 7 | SC-17, 21, 24, 25, 40, 47, 50 |
| **À produire par LUKOJI** (cartes, graphiques, typographies, illustrations, inserts ; les captures servent de source à l'écran) | 34 | SC-01, 03, 04, 05, 06, 07, 09, 12, 13, 14, 16, 18, 19, 20, 22, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 39, 41, 43, 44, 45, 46, 48, 49 |
| **Substitut prévu** | 1 | SC-23 (citation Ecofin en typographie) |

## Droits

- **Captures** : aucun droit n'est confirmé. Toutes relèvent de la **citation courte**, et aucune source ne porte de licence de réutilisation.
- **Photos CC** : crédit auteur et licence à l'écran et au générique. Une adaptation de R04 (CC BY-SA 3.0) reste sous la même licence.

Le détail est dans `registres/credits_droits.md`.

## Constats à transmettre aux ateliers suivants

1. **R06 en 336×504 px** : les scènes SC-24, 25 et 40 devront présenter la photo en encadré ou en format réduit, sans l'agrandir en plein cadre. C'est une contrainte de fabrication, pas une modification éditoriale.
2. **R31** : la capture est un rendu local. Il faudra une capture navigateur par un humain avant diffusion, ou garder seulement la mention de source.
3. **Erratum de documentation** (sans effet sur le script) : le tableau 2.1 de FinAccess 2019 classe l'argent mobile en **« Formal (non-prudential) »**, et non « prudentiel » comme l'indiquait le registre du fact-check final. Le script (« compté comme de la finance formelle ») reste exact.
4. **R30** : la date affichée est le 17/11/2020, alors que l'URL porte le 18. Le storyboard utilise le 17, ce qui est conforme.

## Tests

`tests/test_production_3_1.py` (4 tests) vérifie :
- le storyboard v10 identique au verrou ;
- l'existence et le format PNG de chaque capture, avec citation et scène valides ;
- l'**absence de tout PDF, TXT ou HTML** sous `research/production/` ;
- la couverture de toutes les ressources des 50 scènes par le registre ;
- l'absence de R01, R02, R03, R14 et R28 dans les scènes ;
- l'honnêteté des statuts photo : aucune photo déclarée obtenue sans fichier ; crédit, licence et SHA-1 présents ; R06 signalée insuffisante en 1080p.

## Fichiers

- Collecte : `research/production/3_1/collecte/` (manifeste, README, 27 captures)
- Photos : `research/production/3_1/photos/` (manifeste, script de téléchargement)
- Registres : `research/production/3_1/registres/` (registre central, pages pertinentes, crédits et droits, état par scène)
- Générateur : `research/production/3_1/build_registres_3_1.py` ; organisation : `research/production/3_1/README.md`
