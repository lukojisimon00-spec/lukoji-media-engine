# Production — Atelier 3.1 : ressources documentaires du pilote M-Pesa

Pilote `STO-20261127-001` · référence : **storyboard v10 verrouillé** (empreinte contrôlée par `build_registres_3_1.py`).

```
research/production/3_1/
├── collecte/
│   ├── manifeste_collecte.json   URL, code HTTP, horodatage, taille, SHA-256, pages, mentions de licence, captures (page, citation exacte, scène)
│   ├── README.md                 méthode et échecs de la collecte
│   └── captures/                 27 PNG d'extraits (aucun document intégral) — nommés <ID>_<scène>_<libellé>.png
├── photos/
│   ├── manifeste_photos.json     provenance, licence, crédit à afficher, SHA-1 attendu, dimensions, aptitude 1080p
│   └── telecharger_photos.sh     téléchargement des originaux Commons avec contrôle SHA-1 (à lancer hors limitation 429)
├── registres/
│   ├── registre_ressources_production.json / .md   registre central relié aux scènes
│   ├── pages_pertinentes.md                         pages et passages par document
│   ├── credits_droits.md                            crédits exacts et état des droits
│   └── etat_par_scene.json / .md                    état de préparation des 50 scènes
└── build_registres_3_1.py        régénère les registres (lecture seule sur les livrables verrouillés)
```

Règles :
- **Aucun PDF ni texte intégral** de tiers dans le dépôt : les originaux sont identifiés par URL et SHA-256, et re-téléchargeables.
- Les captures sont des **extraits** destinés à la citation à l'écran ; leurs droits ne sont **pas confirmés**.
- Les fichiers photo ne sont pas encore présents : leurs licences et leurs empreintes sont relevées, et le script les vérifie au téléchargement.
- Régénérer les registres : `python3 research/production/3_1/build_registres_3_1.py`
- Tests : `python3 -m pytest -q tests/test_production_3_1.py`
