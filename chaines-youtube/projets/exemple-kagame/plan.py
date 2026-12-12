"""PLAN DE LA VIDÉO — exemple complet (LES PRÉSIDENTS, « Si tu étais Paul Kagame », 10 min 22 s, déc. 2026).
Ce fichier sert de MODÈLE : copier ce dossier, puis tout réécrire pour le nouveau sujet.
Les médias (assets/) ne sont pas dans Git : ils sont retéléchargés à chaque projet.
Temps en secondes sur la voix off (voir scenes/transcription.txt). Rappel des outils : V(), F(), C(), arc() → outils/kit.py
"""
from kit import V, F, C, arc, FULL, VOA, SOUS

CHAINE = "les-presidents"          # les-presidents | focus-monde | vedettes-maintenant
TITRE = "Si tu étais Paul Kagame"
SLUG = "les-presidents_kagame-rwanda"   # nom des fichiers exportés
FIN = 621.73                       # durée exacte de la voix off (affichée par transcrire.py)
CIBLE = 1.25                       # durée visée d'un plan (1 à 2 s)
MUSIQUE = [("impact-prelude.ogg", 198), ("earth-prelude.oga", 226), ("impact-lento.ogg", 210)]

# Recadrage par vidéo source (x, y, largeur, hauteur en fractions) : enlever logos, bandeaux de noms, sous-titres.
CROP = {**{v: VOA for v in ("v24", "v25", "v26", "v27", "v28", "v29", "v30", "v33", "v36", "v38", "v42", "v45", "v53")},
        **{v: (0, 0, 1, .75) for v in ("v08", "v09", "v10", "v11", "v31")}, "v03": SOUS, "v07": (.15, .1, .7, .62),
        "v02": (.05, 0, .9, .7), "v04": (.05, 0, .9, .8), "v35": (0, .05, 1, .8)}
EXCL = {"v02": [(0, 14), (21.2, 9999)], "v04": [(0, 240)], "v05": [(0, 13), (52, 9999)], "v07": [(0, 30), (205, 9999)],
        "v08": [(0, 20), (250, 9999)], "v09": [(0, 8), (20, 36), (44, 50), (70, 92), (100, 112)], "v10": [(0, 8), (18, 40), (90, 100), (104, 112)],
        "v11": [(0, 8), (22, 34), (48, 58), (62, 68)],
        "v24": [(118, 9999)], "v25": [(125, 9999)], "v26": [(160, 9999)], "v27": [(0, 8), (36, 46)], "v28": [(40, 85), (150, 9999)],
        "v29": [(118, 9999)], "v30": [(135, 9999)], "v31": [(0, 5), (480, 500), (1240, 1265), (1490, 9999)], "v33": [(0, 4), (15, 20)], "v35": [(70, 9999)],
        "v45": [(0, 100), (116, 9999)], "v48": [(0, 12)], "v53": [(0, 10)], "v03": [(0, 60)]}
DEBUT, QUEUE = 3.0, 6.0   # secondes évitées au début / à la fin de chaque source (titres, génériques)

# PARTIES : (début, fin, nom, réserve). Réserve = ids de vidéos (« v12 ») et de photos (« g01 ») mélangés,
# ou plans imposés V()/F(), ou une carte C(). Le monteur pioche dans la réserve, 1 à 2 s par plan.
KAGAME_PODIUM = V("v05.webm", 40.0)
PARTIES = [
    (0.0, 12.20, "Intro — le palais", ["v05", "g01", "v13", "v12", "v16", "g04", "v15"]),
    (12.20, 16.00, "Carte", [C("c1_rwanda")]),
    (16.00, 22.46, "Un pays transformé", ["v12", "v13", "v16", "v09", "v15", "g07"]),
    (22.46, 31.22, "Le rôle du président", ["v05", "k02", "k10", "v03", "k09", "g06", "k04"]),
    (31.22, 47.92, "Les responsabilités", ["v09", "v10", "v50", "v01", "v05", "v11", "v49", "v29", "v38", "v12"]),
    (47.92, 50.30, "Paul Kagame", ["v12", "v13"]),
    (50.30, 55.40, "Paul Kagame", [KAGAME_PODIUM, V("v02.webm", 16.0, (.05, 0, .9, .7)), F("k03", .5, .4, 1.08), F("k06", .5, .35, 1.08)]),
    (55.40, 64.70, "Les responsabilités", ["v05", "v16", "k05", "v13", "v12", "v45"]),
    (64.70, 67.14, "Le mandat commence", [F("k01", .5, .5, 1.12), V("v02.webm", 17.0, (.05, 0, .9, .7))]),
    (67.14, 69.30, "Carte", [C("c2_kigali")]),
    (69.30, 96.20, "Défi 1 — la transformation",
     ["v12", "v13", "g04", "v16", "v09", "g01", "v15", "g06", "v22", "v10", "g02", "v17", "g07", "v11", "v23"]),
    (96.20, 106.40, "Carte", [C("c3_enclave")]),
    (106.40, 122.58, "Infrastructures", ["v40", "t06", "v12", "v09", "g04", "v10", "v16"]),
    (122.58, 150.40, "Croissance", ["v09", "v10", "v11", "v50", "v49", "g03", "v12", "v56", "v13"]),
    (150.40, 186.77, "Défi 2 — l'emploi des jeunes",
     ["v56", "v09", "v10", "v11", "v17", "v50", "g04", "v13", "v47", "v22", "v18", "v12", "v23"]),
    (186.77, 205.87, "L'agriculture", ["t01", "v48", "t04", "v48", "t02", "v48", "t03", "v48", "t07", "t05"]),
    (205.87, 235.01, "Créer des entreprises", ["v56", "v16", "v13", "v09", "v10", "v11", "v50", "v49", "v12", "g03", "v47", "v51", "v15", "v18", "v17"]),
    (235.01, 238.21, "Défi 3 — la RDC", ["v01", "v31"]),
    (238.21, 246.77, "Carte", [C("c4_rdc")]),
    (246.77, 253.53, "Rwanda et RDC", ["v26", "v29", "v31", "v30"]),
    (253.53, 257.77, "Carte", [C("c5_kivu")]),
    (257.77, 268.59, "Le M23", ["v33", "v27", "v30", "v28", "v29", "v31", "v42"]),
    (268.59, 289.60, "Rapports internationaux", ["v27", "v04", "v25", "v29", "v31", "v05", "v26", "v30"]),
    (289.60, 291.00, "Conseil de sécurité", [V("v35.webm", 3.0, (0, .05, 1, .8))]),
    (291.00, 293.20, "Conseil de sécurité", ["v27", "v05"]),
    (293.20, 305.09, "Sécurité et diplomatie", ["v30", "v04", "v05", "v01", "v29", "v38", "v27"]),
    (305.09, 312.73, "Populations civiles", ["v25", "v24", "v31", "v30", "v28"]),
    (312.73, 318.40, "Carte", [C("c6_region")]),
    (318.40, 329.01, "Relations africaines", ["v29", "v05", "v26", "v38", "v27", "v25"]),
    (329.01, 335.05, "Défi 4 — la stabilité", ["v45", F("k08", .5, .45), "v50", "v13"]),
    (335.05, 337.90, "Paul Kagame", [F("k03", .5, .4, 1.08), V("v05.webm", 41.8), F("k08", .45, .5, 1.08)]),
    (337.90, 349.60, "Élection 2024", [F("k07", .5, .5, 1.1), "v49", "v50", "v45", "v51", F("k04", .5, .5), "k09"]),
    (349.60, 375.11, "Libertés et débat", ["v45", "v27", "v12", "v13", "v16", "k05", "k02", "v51", "v47", "v15", "v50"]),
    (375.11, 410.60, "Gouverner", ["v45", "v49", "v50", "v13", "v12", "g05", "v56", "v17", "v47", "v51", "v15", "g03", "v16", "v18", "v40", "t05"]),
    (410.60, 413.50, "Défi 5 — l'image", ["v16", "v19", "v20", "g06"]),
    (413.50, 418.30, "Carte", [C("c7_monde")]),
    (418.30, 445.55, "Investisseurs et tourisme",
     ["v16", "g01", "g06", "v22", "v23", "v17", "v18", "v19", "v20", "v03", "v15", "v13", "g07", "v51"]),
    (445.55, 494.29, "L'image internationale",
     ["v27", "v04", "v05", "v03", "v29", "v33", "v31", "k02", "k10", "k05", "v12", "v16", "g04", "v26"]),
    (494.29, 497.95, "Fin de mandat", [F("k08", .5, .45), "v13", "g05"]),
    (497.95, 510.19, "Les priorités", ["v13", "t05", "v40", "v56", "v10", "v09", "v12", "t03"]),
    (510.19, 540.89, "Préparer l'avenir", ["v56", "v45", "v13", "v17", "k08", "v12", "g04", "v51", "v15", "v18", "v09"]),
    (540.89, 555.75, "Quel Rwanda ?", ["v12", "g01", "v49", "t02", "v13", "v15", "v50", "t07", "v22", "v56", "g04", "v19", "t06", "v16", "v20"]),
    (555.75, 587.03, "Diriger le Rwanda",
     ["v12", "v56", "v05", "v26", "v13", "v16", "v27", "v49", "g04", "v30", "v40", "v45", "v01", "v22"]),
    (587.03, 603.73, "Ta décision", [F("k03", .5, .4, 1.08), V("v03.webm", 537.5, SOUS), "v12", "v16", "v15", "v51", "v56", "v19", "v20", "g01", "g04", "v22", "v05"]),
    (603.73, 617.45, "Abonne-toi", ["v16", "v15", "v18", "v19", "v20", "g07", "v22", "v23", "v12", "v51", "g06"]),
    (617.45, FIN, "Fin", ["v15", "v12", "v13", "v18", "v16", "g05", "g07", "g01"]),
]

# Glissements (transition) au début de certaines parties : slideleft, slideup, slideright, slidedown
GLISSE = {12.2: "slideleft", 69.3: "slideup", 150.4: "slideleft", 235.0: "slideup", 329.0: "slideleft",
          410.6: "slideup", 494.3: "slideleft", 555.8: "slideup", 587.0: "slideleft"}

# Textes animés : (début, fin, modèle, paramètres) — modèles : nom, titre, chapitre, lieu, liste, choix, fin, etiquette
MOTION = [
    (64.70, 67.10, "titre", dict(l1="TON MANDAT COMMENCE", l2="Bienvenue dans le fauteuil présidentiel", taille=112)),
    (50.30, 55.40, "nom", dict(l1="PAUL KAGAME", l2="Président du Rwanda", drapeau="rwanda")),
    (69.30, 73.00, "chapitre", dict(n="1", titre="Maintenir le rythme|de la transformation")),
    (80.32, 84.30, "lieu", dict(l1="KIGALI", l2="Capitale du Rwanda")),
    (126.80, 131.60, "titre", dict(l1="9,4 %", l2="Croissance de l'économie rwandaise en 2025",
                                   src="Estimation · Banque mondiale", compte=dict(de=0, a=9.4, dec=1, suf=" %"))),
    (150.40, 154.10, "chapitre", dict(n="2", titre="L'emploi|des jeunes")),
    (186.77, 190.40, "titre", dict(l1="AGRICULTURE", l2="Une part importante de la population active")),
    (235.01, 238.21, "chapitre", dict(n="3", titre="La crise|avec la RDC")),
    (258.20, 262.20, "titre", dict(l1="M23", l2="Mouvement armé actif dans l'est de la RDC")),
    (280.95, 285.20, "titre", dict(l1="2025", l2="Rapport du Groupe d'experts de l'ONU sur la RDC")),
    (289.60, 291.00, "lieu", dict(l1="CONSEIL DE SÉCURITÉ", l2="Nations unies")),
    (305.09, 308.80, "lieu", dict(l1="EST DE LA RDC", l2="Populations civiles déplacées")),
    (329.01, 332.90, "chapitre", dict(n="4", titre="La stabilité|politique")),
    (335.05, 337.85, "titre", dict(l1="DEPUIS 2000", l2="Paul Kagame à la tête du Rwanda")),
    (337.95, 343.90, "titre", dict(l1="≈ 99 %", l2="des suffrages exprimés",
                                   src="Présidentielle · juillet 2024", compte=dict(de=0, a=99, dec=0, pre="≈ ", suf=" %"))),
    (346.40, 349.50, "titre", dict(l1="5 ANS", l2="Nouveau mandat depuis août 2024")),
    (356.19, 361.00, "titre", dict(l1="HUMAN RIGHTS WATCH · FREEDOM HOUSE", taille=74,
                                   l2="Préoccupations sur les libertés politiques")),
    (410.60, 413.50, "chapitre", dict(n="5", titre="L'image|internationale")),
    (494.29, 497.90, "titre", dict(l1="FIN DE MANDAT", l2="Plusieurs priorités devant toi")),
    (497.95, 510.10, "liste", dict(titre="TES PRIORITÉS", items=[
        dict(t=498.39, txt="Moderniser Kigali"), dict(t=500.43, txt="Investir dans les campagnes"),
        dict(t=502.41, txt="Développer l'industrie"), dict(t=503.81, txt="Améliorer l'éducation"),
        dict(t=505.35, txt="Renforcer les hôpitaux"), dict(t=506.73, txt="Créer plus d'emplois")])),
    (540.89, 555.60, "liste", dict(titre="QUEL RWANDA LAISSERAS-TU ?", items=[
        dict(t=544.07, txt="Un pays plus industrialisé"), dict(t=546.13, txt="Une économie plus inclusive"),
        dict(t=548.07, txt="Des institutions plus solides"), dict(t=550.01, txt="Une région plus pacifique")])),
    (589.75, 603.60, "choix", dict(question="SI TU ÉTAIS PAUL KAGAME… TA PREMIÈRE DÉCISION ?", items=[
        dict(t=594.03, fin=596.17, txt="Investir dans l'économie"), dict(t=596.17, fin=598.37, txt="Créer des emplois pour les jeunes"),
        dict(t=598.37, fin=600.99, txt="Améliorer les relations avec la RDC"), dict(t=600.99, txt="Plus de place au débat politique")])),
    (603.73, 606.40, "titre", dict(l1="ÉCRIS TA RÉPONSE", l2="dans les commentaires")),
    (606.49, 610.80, "titre", dict(l1="ABONNE-TOI", l2="La série « Dans la peau des présidents »")),
    (617.45, 621.73, "fin", dict()),
]

# Cartes animées (plans pleins) : id → (début, fin, réglages). Les mêmes intervalles sont dans PARTIES avec C(id).
KGL = (30.0586, -1.9516)
NEUTRE = "175,190,210"


CARTES = {
    # « Tu diriges le Rwanda » : de l'Afrique entière jusqu'au Rwanda
    "c1_rwanda": (12.20, 16.00, dict(donnees="afrique",
        camera=[dict(t=0, lon=20, lat=2, k=12), dict(t=.6, lon=20, lat=2, k=12.5), dict(t=2.8, lon=29.9, lat=-1.95, k=250)],
        pays=[dict(id="RWA", t=1.2, d=.9)],
        etiquettes=[dict(txt="RWANDA", lon=29.92, lat=-2.05, t=2.3, taille="600 92px", ls=14)])),
    # « Bienvenue au Rwanda » : Kigali pulse
    "c2_kigali": (67.14, 69.30, dict(donnees="afrique",
        camera=[dict(t=0, lon=29.95, lat=-1.95, k=270), dict(t=2.2, lon=30.0, lat=-1.95, k=330)],
        pays=[dict(id="RWA", t=0, d=.3, alpha=.55)],
        villes=[dict(nom="KIGALI", lon=KGL[0], lat=KGL[1], t=.25, capitale=True, r=11, taille="700 40px", dy=-46)],
        titre="BIENVENUE AU RWANDA", sous="Capitale : Kigali")),
    # « petit et enclavé… pas d'accès direct à la mer… corridors des pays voisins »
    "c3_enclave": (96.20, 106.40, dict(donnees="afrique",
        camera=[dict(t=0, lon=30, lat=-2.0, k=240), dict(t=2.6, lon=30, lat=-2.0, k=210), dict(t=4.6, lon=34.6, lat=-3.2, k=92)],
        pays=[dict(id="RWA", t=0, d=.5)],
        etiquettes=[dict(txt="PAYS ENCLAVÉ", lon=29.95, lat=-2.55, t=.5, taille="600 54px", ls=8, fin=3.6),
                    dict(txt="OCÉAN INDIEN", lon=42.6, lat=-6.3, t=4.4, taille="500 38px", ls=10, col="#8FB4D8")],
        villes=[dict(nom="Kigali", lon=KGL[0], lat=KGL[1], t=0, capitale=True, pulse=False, dy=-34),
                dict(nom="Mombasa", lon=39.688, lat=-4.038, t=6.2, pulse=True, dx=-20, dy=-36, align="right"),
                dict(nom="Dar es Salaam", lon=39.266, lat=-6.798, t=7.4, pulse=True, dx=-20, dy=34, align="right")],
        trajets=[dict(pts=[list(KGL), [30.6, -1.0], [32.58, .32], [34.5, .45], [36.81, -1.28], [38.5, -3.0], [39.688, -4.038]],
                      t=5.0, d=1.6, label="Corridor nord", mi=3, dx=0, dy=-38),
                 dict(pts=[list(KGL), [30.8, -2.6], [31.6, -3.8], [33.4, -5.0], [35.75, -6.18], [37.7, -6.6], [39.266, -6.798]],
                      t=6.2, d=1.6, label="Corridor central", mi=3, dx=-40, dy=44)])),
    # « région des Grands Lacs… ton voisin, la République démocratique du Congo »
    "c4_rdc": (238.21, 246.77, dict(donnees="afrique",
        camera=[dict(t=0, lon=29.5, lat=-1.0, k=120), dict(t=3.6, lon=28.0, lat=-1.6, k=62), dict(t=8.6, lon=27.0, lat=-2.0, k=48)],
        pays=[dict(id="RWA", t=.2, d=.6), dict(id="COD", t=4.1, d=.9, col="120,150,200", alpha=.45, trait="190,210,240")],
        etiquettes=[dict(txt="RÉGION DES GRANDS LACS", lon=30.2, lat=1.9, t=.6, taille="600 54px", ls=8, fin=3.8),
                    dict(txt="RWANDA", lon=29.95, lat=-2.1, t=.9, taille="600 36px", ls=6),
                    dict(txt="RD CONGO", lon=22.0, lat=-3.0, t=4.4, taille="600 76px", ls=12)])),
    # « l'est de la RDC est confronté à des conflits armés » : Kivu, Goma, Bukavu, frontière
    "c5_kivu": (253.53, 257.77, dict(donnees="afrique",
        camera=[dict(t=0, lon=28.4, lat=-1.3, k=150), dict(t=4.3, lon=28.9, lat=-1.6, k=200)],
        pays=[dict(id="RWA", t=0, d=.4, alpha=.7, clignote=True)],
        provinces=[dict(nom="Nord-Kivu", t=.2), dict(nom="Sud-Kivu", t=.5)],
        etiquettes=[dict(txt="NORD-KIVU", lon=28.2, lat=-.4, t=.6, taille="600 44px", ls=6),
                    dict(txt="SUD-KIVU", lon=27.9, lat=-3.2, t=.9, taille="600 44px", ls=6),
                    dict(txt="RWANDA", lon=30.0, lat=-2.2, t=.4, taille="600 38px", ls=6)],
        villes=[dict(nom="Goma", lon=29.222, lat=-1.679, t=1.3, col="255,110,80", dx=-22, align="right"),
                dict(nom="Bukavu", lon=28.84, lat=-2.51, t=1.8, col="255,110,80", dx=-22, align="right")])),
    # « conséquences régionales… préserver les relations avec les autres pays africains »
    "c6_region": (312.73, 318.40, dict(donnees="afrique",
        camera=[dict(t=0, lon=30.0, lat=-2.0, k=150), dict(t=2.2, lon=30.5, lat=-2.5, k=58), dict(t=5.7, lon=30.5, lat=-2.5, k=52)],
        pays=[dict(id="RWA", t=0, d=.4),
              dict(id="UGA", t=1.6, col=NEUTRE, alpha=.35), dict(id="BDI", t=2.0, col=NEUTRE, alpha=.35),
              dict(id="TZA", t=2.4, col=NEUTRE, alpha=.35), dict(id="COD", t=2.8, col=NEUTRE, alpha=.35),
              dict(id="KEN", t=3.2, col=NEUTRE, alpha=.25)],
        etiquettes=[dict(txt="OUGANDA", lon=32.4, lat=1.4, t=1.8, taille="600 34px", ls=5),
                    dict(txt="BURUNDI", lon=29.9, lat=-3.45, t=2.2, taille="600 28px", ls=4),
                    dict(txt="TANZANIE", lon=34.6, lat=-6.3, t=2.6, taille="600 34px", ls=5),
                    dict(txt="RD CONGO", lon=24.5, lat=-3.5, t=3.0, taille="600 40px", ls=6),
                    dict(txt="KENYA", lon=37.6, lat=.4, t=3.4, taille="600 34px", ls=5),
                    dict(txt="RWANDA", lon=29.95, lat=-1.75, t=.4, taille="600 30px", ls=4)])),
    # « tu quittes Kigali… investisseurs, sommets internationaux, partenaires étrangers »
    "c7_monde": (413.50, 418.30, dict(donnees="afrique",
        camera=[dict(t=0, lon=30.0, lat=-1.95, k=220), dict(t=2.4, lon=24, lat=6, k=11), dict(t=4.8, lon=24, lat=6, k=10)],
        pays=[dict(id="RWA", t=0, d=.3)],
        villes=[dict(nom="Kigali", lon=KGL[0], lat=KGL[1], t=0, capitale=True, dy=-36)],
        trajets=[dict(pts=arc(KGL, (4, 50.5), .18), t=1.4, d=1.5, ep=4),
                 dict(pts=arc(KGL, (55, 25), -.2), t=1.7, d=1.4, ep=4),
                 dict(pts=arc(KGL, (118, 12), -.1), t=2.0, d=1.6, ep=4),
                 dict(pts=arc(KGL, (-72, 6), .1), t=2.2, d=1.7, ep=4),
                 dict(pts=arc(KGL, (28.0, -26.2), .2), t=2.5, d=1.2, ep=4),
                 dict(pts=arc(KGL, (-0.2, 5.6), -.15), t=2.8, d=1.2, ep=4)])),
}
