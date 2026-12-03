# Production — Atelier 3.2 : plans graphiques du pilote M-Pesa

Pilote `STO-20261127-001` · référence : **storyboard v10 verrouillé** (empreinte contrôlée par `build_spec_3_2.py`).

```
research/production/3_2/
├── build_spec_3_2.py        lit verrou + storyboard v10 + script v21 → plans_spec.json et CAHIER_VOIX_OFF.md
├── plans_spec.json          33 plans graphiques (textes à l'écran repris tels quels du storyboard)
├── outils/
│   ├── package.json         d3-geo, topojson-client, world-atlas (Natural Earth 1:50m) — `npm install` dans ce dossier
│   └── render_plans.mjs     rendu PNG 1920×1080 (Playwright/Chromium), deux thèmes, contrôle des zones réservées
├── plans/sombre/SC-xx.png   thème conforme au storyboard (aplats #555555 sur noir)
├── plans/chaine/SC-xx.png   thème de la chaîne YouTube (fond clair tramé, dégradé jaune→orange cerné de noir)
├── planche_contact_*.png    vue d'ensemble par thème
├── rendu_controle.json      alertes de cadrage par plan (logo haut gauche, réserve bas droit, zone sûre)
├── registre_plans_3_2.py    → registre_plans.json / .md (empreintes, textes, notes de fabrication)
```

Régénérer :

```
python3 research/production/3_2/build_spec_3_2.py
(cd research/production/3_2/outils && npm install && node render_plans.mjs)   # THEMES=sombre pour un seul thème
python3 research/production/3_2/registre_plans_3_2.py
python3 -m pytest -q tests/test_production_3_2.py
```

Les images sont des **images-clés (état final)** : l'animation décrite dans le storyboard se fait au montage
(DaVinci Resolve/Fusion ou équivalent gratuit). Le logo affiché en haut à gauche est un **aperçu** du filigrane,
qui est posé au montage par le moteur.
