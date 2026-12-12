"""Contenu de démonstration commun aux 3 chaînes (aperçu des styles : python3 outils/apercu.py projets/demo-<chaîne>)."""
from kit import arc

FIN = 60.0
TITRE = "Démonstration des styles"
PARTIES = []
PARIS, DAKAR, NY, LAGOS = (2.35, 48.86), (-17.45, 14.69), (-74.0, 40.71), (3.38, 6.52)


def motion(chapitre):
    return [
        (0.0, 4.0, "nom", dict(l1="PRÉNOM NOM", l2="Fonction de la personne", drapeau="senegal")),
        (5.0, 9.0, "titre", dict(l1="9,4 %", l2="Une phrase qui explique le chiffre", src="Source · Banque mondiale",
                                 compte=dict(de=0, a=9.4, dec=1, suf=" %"))),
        (10.0, 14.0, "titre", dict(l1="UN GRAND TITRE", l2="Le sous-titre en une ligne")),
        (15.0, 19.0, "chapitre", dict(n="1", titre="Le titre|du chapitre")),
        (20.0, 24.0, "lieu", dict(l1="DAKAR", l2="Sénégal")),
        (25.0, 31.0, "liste", dict(titre="LES PRIORITÉS", items=[dict(t=25.6, txt="Premier point"), dict(t=26.4, txt="Deuxième point"),
                                                                 dict(t=27.2, txt="Troisième point"), dict(t=28.0, txt="Quatrième point")])),
        (32.0, 38.0, "choix", dict(question="ET TOI, QUE FERAIS-TU ?", items=[dict(t=32.5, fin=33.5, txt="Premier choix"),
              dict(t=33.5, fin=34.5, txt="Deuxième choix"), dict(t=34.5, fin=35.5, txt="Troisième choix"), dict(t=35.5, txt="Quatrième choix")])),
        (39.0, 42.0, "etiquette", dict(l1="EXCLU" if chapitre == "v" else "ESTIMATION")),
        (43.0, 47.0, "fin", dict()),
    ]


def cartes(globe=False):
    c1 = dict(camera=[dict(t=0, lon=10, lat=20, k=7), dict(t=2.6, lon=-14.5, lat=14.4, k=95)],
              pays=[dict(id="SEN", t=1.4, d=.8)], etiquettes=[dict(txt="SÉNÉGAL", lon=-14.4, lat=15.6, t=2.2, taille="600 80px", ls=10)],
              villes=[dict(nom="Dakar", lon=DAKAR[0], lat=DAKAR[1], t=2.5, capitale=True, dy=-40, etoile=True)])
    if globe: c1["globe"] = dict(fin=1.6, lon0=60, lat0=20)
    c2 = dict(camera=[dict(t=0, lon=-30, lat=25, k=6.5), dict(t=4, lon=-30, lat=25, k=7.2)],
              villes=[dict(nom=n, lon=p[0], lat=p[1], t=t, dy=-36, etoile=True) for n, p, t in
                      (("Dakar", DAKAR, .2), ("Paris", PARIS, 1.3), ("New York", NY, 2.4), ("Lagos", LAGOS, 3.2))],
              trajets=[dict(pts=arc(DAKAR, PARIS, .2), t=.4, d=1.0, ep=4), dict(pts=arc(PARIS, NY, -.15), t=1.5, d=1.0, ep=4),
                       dict(pts=arc(NY, LAGOS, -.2), t=2.6, d=.9, ep=4)],
              titre="LE PARCOURS", sous="Dakar → Paris → New York → Lagos")
    return {"carte_pays": (48.0, 52.0, c1), "carte_trajet": (53.0, 57.5, c2)}
