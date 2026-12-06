"""Découpage du documentaire — FOCUS MONDE · « L'IA peut-elle menacer Internet ? »

Chaque plan est calé sur les horodatages de la voix off (analyse/transcription.json).
t0 / t1 : bornes du plan en secondes.

Types : photo · video · mosaique · globe · ia · analyse · chiffrement · maths · verif · chrono · flux ·
        quantique · comparaison · pqc · carte · facteurs · cadenas · fin

Champs communs :
  lieu / sous   étiquette en haut à gauche (lieu, légende factuelle de la photo)
  (les textes à l'écran ne sont plus attachés aux plans : voir BEATS plus bas)
  transition    "zoom" (défaut : zoom flouté) · "glisse" (fouetté latéral) · "fondu" · "coupe" · "noir"
"""

DUREE_VOIX = 637.6
DUREE_TOTALE = 641.5

# ------------------------------------------------------------------ chapitres (temps absolus)
CHAPITRES = [
    (61.1, "01", "La sécurité d'Internet"),
    (130.3, "02", "L'annonce"),
    (230.9, "03", "Les risques pour le monde numérique"),
    (279.5, "04", "L'informatique quantique"),
    (412.6, "05", "La course technologique mondiale"),
    (456.5, "06", "L'Afrique et la souveraineté numérique"),
    (485.1, "07", "Les marchés sous pression"),
    (538.6, "08", "La leçon"),
]


def P(t0, t1, img, z0=1.0, z1=1.12, f0=(0.5, 0.5), f1=None, **kw):
    d = dict(t0=t0, t1=t1, type="photo", img=img, kb=dict(z0=z0, z1=z1, f0=f0, f1=f1 or f0))
    d.update(kw)
    return d


def A(t0, t1, typ, **kw):
    d = dict(t0=t0, t1=t1, type=typ)
    d.update(kw)
    return d


PLANS = [
    # ============================================================ INTRODUCTION
    A(0.0, 4.2, "globe", variante="intro", lon0=-20, lat0=22, vrot=5, t_liens=1.0, pas_liens=0.22, transition="noir"),
    P(4.2, 8.4, "smartphone_messages", 1.05, 1.18, (0.5, 0.42)),
    P(8.4, 11.6, "circuit_macro", 1.0, 1.15, (0.35, 0.5), (0.6, 0.5)),
    P(11.6, 15.0, "supercalc_fermi", 1.0, 1.1, (0.3, 0.5), (0.55, 0.5), lieu="Supercalculateur", sous="Fermi, Cineca (Italie)"),
    P(15.0, 20.7, "asie_nuit", 1.0, 1.2, (0.35, 0.45), (0.55, 0.5), lieu="La Terre la nuit", sous="Asie et Moyen-Orient — NASA, 2016"),
    A(20.7, 25.5, "video", video="nasa_iss_extrait_600s.mp4", debut=2, lieu="Vue depuis la Station spatiale internationale",
      sous="NASA"),
    A(25.5, 27.2, "ia"),
    P(27.2, 32.0, "racks_datacenter", 1.0, 1.1, (0.5, 0.5), sombre=0.35),
    P(32.0, 34.4, "openai_loupe", 1.05, 1.15, (0.5, 0.5)),
    P(34.4, 39.0, "dario_amodei", 1.0, 1.1, (0.55, 0.4), lieu="Dario Amodei, dirigeant d'Anthropic", sous="TechCrunch Disrupt, 2023"),
    A(39.0, 46.1, "analyse", t_trouve=3.2, label="FAIBLESSE DÉTECTÉE", legende_ia="Chercheurs + IA"),
    P(46.1, 48.9, "nersc_baie_arriere", 1.0, 1.1, (0.5, 0.35), (0.5, 0.6), lieu="Centre de calcul NERSC", sous="Berkeley, États-Unis"),
    A(48.9, 55.1, "globe", variante="fissure", lon0=0, lat0=20, vrot=3, t_liens=0.0, pas_liens=0.05, t_cadenas=0.2, t_fissure=3.3,
      cx=640, R=380),
    A(55.1, 61.1, "mosaique", decale=True,
      panneaux=[
        dict(img="wmf_serveurs2", legende="Nos données", t=55.4),
        dict(img="terminal_paiement", legende="Notre argent", t=58.5, f=(0.5, 0.45)),
        dict(img="smartphone_metro", legende="Nos communications", t=59.9, f=(0.5, 0.5))]),

    # ============================================================ 01 — LA SÉCURITÉ D'INTERNET
    P(61.1, 67.4, "wmf_serveurs", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), sombre=0.25, transition="noir"),
    P(67.4, 71.6, "usa_nuit", 1.0, 1.15, (0.55, 0.5), (0.65, 0.45), lieu="Les États-Unis la nuit", sous="NASA Earth Observatory, 2012"),
    P(71.6, 77.0, "paiement_sans_contact", 1.0, 1.12, (0.5, 0.45), cadre=True, pos=0.66),
    P(77.0, 84.3, "enigma", 1.0, 1.15, (0.45, 0.5), (0.55, 0.45), lieu="Machine Enigma", sous="Collection de l'armée suisse"),
    A(84.3, 97.4, "chiffrement"),
    P(97.4, 106.8, "nersc_technicien", 1.0, 1.12, (0.5, 0.45), sombre=0.3),
    P(106.8, 112.3, "guichet_atm", 1.0, 1.12, (0.5, 0.5), sat=0.6),
    A(112.3, 123.8, "maths", t2=4.8),
    A(123.8, 130.3, "ia"),

    # ============================================================ 02 — L'ANNONCE
    P(130.3, 136.5, "openai_commission", 1.0, 1.1, (0.5, 0.45), sombre=0.45, transition="noir"),
    A(136.5, 143.9, "analyse", t_trouve=1.0, label="MÉCANISMES CRYPTOGRAPHIQUES", legende_ia="Modèles non commercialisés"),
    A(143.9, 161.6, "verif", surtitre="Ce que disent les deux entreprises", items=[
        dict(t=146.1, ok=False, txt="L'ensemble d'Internet aurait été piraté"),
        dict(t=149.9, ok=False, txt="Des comptes bancaires ou des conversations compromis"),
        dict(t=156.0, ok=True, txt="Des faiblesses mathématiques qui existaient déjà")]),
    A(161.6, 171.4, "analyse", t_trouve=4.9, label="FAIBLESSE PRÉSENTE DEPUIS LONGTEMPS", legende_ia="Un outil de détection"),
    P(171.4, 180.4, "clavier_cc0", 1.0, 1.12, (0.5, 0.5), sombre=0.3),
    P(180.4, 189.1, "supercalc_jupiter", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), lieu="Supercalculateur JUPITER",
      sous="Forschungszentrum Jülich (Allemagne)"),
    A(189.1, 193.3, "globe", variante="protection", lon0=60, lat0=15, vrot=4, t_liens=0.0, pas_liens=0.1, t_cadenas=0.3),
    P(193.3, 202.4, "nersc_baie_arriere", 1.15, 1.3, (0.5, 0.7), (0.5, 0.4), sat=0.5, sombre=0.25),
    A(202.4, 207.4, "carte", cams=[(202.4, -98, 39, 70), (207.4, -95, 39, 60)], surbr=[("usa", 202.6, 999)],
      villes=[("washington", 203.5, "Washington", "d")], surtitre="Signalement aux autorités américaines"),
    P(207.4, 211.3, "racks_datacenter", 1.1, 1.22, (0.5, 0.5), (0.4, 0.5)),
    A(211.3, 221.9, "chrono", surtitre="Calendrier annoncé", jalons=[(211.6, "5 déc. 2026", "Annonce commune\nd'OpenAI et d'Anthropic"),
                                                                    (218.1, "1er sem. 2027", "Objectif de migration vers\nde nouvelles protections")]),
    P(221.9, 230.9, "smartphone_main_cc0", 1.0, 1.1, (0.5, 0.5)),

    # ============================================================ 03 — LES RISQUES
    A(230.9, 239.9, "globe", variante="intro", lon0=-40, lat0=25, vrot=6, t_liens=0.2, pas_liens=0.15, transition="noir"),
    P(239.9, 243.2, "bourse_francfort", 1.0, 1.1, (0.5, 0.5), lieu="Bourse de Francfort", sous="Allemagne"),
    A(243.2, 259.5, "flux", surtitre="Au cœur de l'économie numérique", t_faille=252.3, i_faille=2,
      acteurs=[(243.3, "BANQUES"), (244.5, "ADMINISTRATIONS"), (245.0, "HÔPITAUX"), (246.3, "COMMERCE EN LIGNE"),
               (247.4, "INFRASTRUCTURES")]),
    P(259.5, 263.4, "terminal_paiement", 1.0, 1.1, (0.5, 0.45), cadre=True, pos=0.74),
    P(263.4, 266.0, "hopital_poste", 1.0, 1.1, (0.5, 0.5), cadre=True, pos=0.4),
    P(266.0, 270.9, "port_conteneurs", 1.0, 1.12, (0.45, 0.5), (0.6, 0.5)),
    P(270.9, 279.5, "noc_batelco", 1.0, 1.12, (0.5, 0.5), sombre=0.3, lieu="Centre de supervision réseau", sous="Batelco, Bahreïn"),

    # ============================================================ 04 — L'INFORMATIQUE QUANTIQUE
    P(279.5, 286.9, "ibm_q_fraunhofer", 1.0, 1.12, (0.5, 0.5), sombre=0.25, transition="noir",
      lieu="IBM Quantum System One", sous="Ehningen (Allemagne)"),
    P(286.9, 289.9, "ibm_q_installation", 1.0, 1.1, (0.5, 0.5),
      lieu="Installation d'un ordinateur quantique",
      sous="Ingénieurs d'IBM, Ehningen"),
    A(289.9, 297.5, "quantique", t_q=291.9),
    P(297.5, 304.3, "ibm_q_yorktown", 1.0, 1.1, (0.5, 0.45), cadre=True, pos=0.66, lieu="IBM Quantum System One",
      sous="Centre de recherche Thomas J. Watson (États-Unis)"),
    A(304.3, 332.4, "comparaison", t_croise=328.0,
      ia=[(312.9, "Découvrir des faiblesses\nmathématiques"), (317.1, "Analyser des systèmes\ncomplexes")],
      qu=[(320.1, "De nouvelles capacités\nde calcul"), (324.7, "Pourrait fragiliser certaines\nprotections actuelles")]),
    A(332.4, 350.5, "pqc", t_titre=337.6, t_titre_fin=342.6, t_onde=342.9),
    P(350.5, 355.2, "nist_campus", 1.0, 1.12, (0.5, 0.5), lieu="NIST, Gaithersburg (États-Unis)",
      sous="Institut national des normes et de la technologie"),
    A(355.2, 359.5, "fond"),
    P(359.5, 364.4, "cable_ifriqiya", 1.0, 1.12, (0.5, 0.5), lieu="Atterrissement du câble sous-marin Ifriqiya",
      sous="Bizerte (Tunisie)"),
    P(364.4, 369.2, "racks_amravati", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), lieu="Centre de données", sous="Amravati (Inde)"),
    P(369.2, 374.2, "teraco_isando", 1.0, 1.12, (0.5, 0.5), sombre=0.3, lieu="Centre de données Teraco",
      sous="Isando, Johannesburg (Afrique du Sud)"),
    A(374.2, 383.9, "mosaique", panneaux=[
        dict(img="bourse_francfort2", legende="Banques", t=374.3),
        dict(img="antenne_afrique", legende="Télécommunications", t=375.2),
        dict(img="berlaymont", legende="Administrations", t=376.9),
        dict(img="wmf_serveurs", legende="Plateformes", t=378.4)]),
    A(383.9, 388.6, "globe", variante="intro", lon0=20, lat0=10, vrot=6, t_liens=0.0, pas_liens=0.12, eclat=0.8),
    A(388.6, 391.9, "carte", cams=[(388.6, 10, 15, 160), (391.9, 12, 10, 130)],
      surtitre="Internet ne s'arrête pas aux frontières"),
    P(391.9, 395.4, "kinshasa_boulevard", 1.0, 1.1, (0.5, 0.5), lieu="Kinshasa, RD Congo", sous="Boulevard du 30 Juin"),
    A(395.4, 402.9, "carte", cams=[(395.4, 15, 12, 115), (402.9, 15, 20, 205)],
      surbr=[("rdc", 395.4, 999)],
      villes=[("kinshasa", 395.4, "Kinshasa", "d"), ("francfort", 396.3, "Europe", "d"), ("ashburn", 398.4, "Amérique du Nord", "g"),
              ("singapour", 399.4, "Asie", "d"), ("johannesburg", 400.2, "Afrique australe", "d")],
      liaisons=[("kinshasa", "francfort", 395.7), ("francfort", "ashburn", 397.9), ("francfort", "singapour", 398.9),
                ("kinshasa", "johannesburg", 399.8)]),
    A(402.9, 412.6, "globe", variante="intro", lon0=-30, lat0=20, vrot=8, t_liens=0.0, pas_liens=0.08,
      liens=[("washington", "londres"), ("londres", "francfort"), ("francfort", "dubai"), ("dubai", "mumbai"),
             ("mumbai", "singapour"), ("singapour", "tokyo"), ("tokyo", "san_francisco"), ("san_francisco", "new_york"),
             ("lagos", "londres"), ("kinshasa", "marseille"), ("nairobi", "dubai"), ("johannesburg", "sao_paulo"),
             ("sao_paulo", "new_york"), ("le_caire", "marseille"), ("dakar", "sao_paulo"), ("shanghai", "singapour")]),

    # ============================================================ 05 — LA COURSE TECHNOLOGIQUE
    P(412.6, 421.9, "pudong_nuit", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), sombre=0.3, transition="noir",
      lieu="Pudong, Shanghai", sous="Chine"),
    P(421.9, 425.9, "supercalc_jupiter", 1.12, 1.25, (0.6, 0.5), (0.45, 0.5)),
    P(425.9, 428.6, "wafer", 1.0, 1.15, (0.5, 0.5), lieu="Tranche de silicium", sous="Semi-conducteurs"),
    P(428.6, 430.6, "switch_cables", 1.05, 1.15, (0.5, 0.5)),
    P(430.6, 436.6, "shenzhen", 1.0, 1.12, (0.45, 0.55), (0.6, 0.5), sombre=0.2, lieu="Shenzhen", sous="Chine"),
    A(436.6, 448.4, "carte", cams=[(436.6, 20, 30, 330), (448.4, 25, 30, 300)],
      surbr=[("usa", 436.7, 999), ("chine", 437.9, 999), ("ue", 438.4, 999)],
      pays_labels=[("usa", 436.8, (39, -100), "États-Unis", "b"), ("chine", 438.0, (35, 103), "Chine", "b"),
                   ("ue", 438.5, (49, 12), "Union européenne", "h")]),
    P(448.4, 456.5, "asie_nuit", 1.15, 1.3, (0.7, 0.4), (0.5, 0.5), sat=0.6, sombre=0.2),

    # ============================================================ 06 — L'AFRIQUE
    P(456.5, 460.6, "afrique_satellite", 1.0, 1.15, (0.5, 0.45), sombre=0.25, transition="noir",
      lieu="L'Afrique vue par le satellite Suomi NPP", sous="NASA / NOAA"),
    P(460.6, 463.6, "mpesa_nairobi", 1.0, 1.12, (0.5, 0.5), lieu="Agent de paiement mobile M-Pesa", sous="Nairobi, Kenya"),
    P(463.6, 466.2, "antenne_afrique", 1.0, 1.1, (0.5, 0.4), cadre=True, pos=0.64, lieu="Mât de télécommunication",
      sous="Afrique"),
    P(466.2, 469.3, "nairobi_skyline", 1.0, 1.1, (0.4, 0.5), (0.6, 0.5), lieu="Nairobi", sous="Kenya"),
    A(469.3, 478.9, "carte", cams=[(469.3, 18, -1, 140), (478.9, 18, -1, 128)], surbr=[("afrique", 469.4, 999)],
      villes=[("kinshasa", 469.8, "Kinshasa", "d"), ("lagos", 470.3, "Lagos", "h"), ("nairobi", 470.8, "Nairobi", "d"),
              ("dakar", 471.2, "Dakar", "g"), ("johannesburg", 471.6, "Johannesburg", "d"), ("le_caire", 472.0, "Le Caire", "d"),
              ("abidjan", 472.4, "Abidjan", "b"), ("addis_abeba", 472.8, "Addis-Abeba", "d")],
      liaisons=[("kinshasa", "nairobi", 473.2), ("lagos", "kinshasa", 473.5), ("dakar", "abidjan", 473.8),
                ("johannesburg", "kinshasa", 474.1), ("le_caire", "addis_abeba", 474.4), ("abidjan", "lagos", 474.7)],
      surtitre="Connecter, et protéger"),
    P(478.9, 485.1, "kinshasa_2013", 1.0, 1.12, (0.45, 0.5), (0.6, 0.5), lieu="Kinshasa, RD Congo", sous="Boulevard du 30 Juin, 2013"),

    # ============================================================ 07 — LES MARCHÉS
    P(485.1, 490.2, "bourse_nyse", 1.0, 1.12, (0.5, 0.5), transition="noir", lieu="Bourse de New York", sous="Wall Street"),
    P(490.2, 496.6, "bitcoin_main", 1.0, 1.15, (0.5, 0.5), (0.45, 0.45)),
    P(496.6, 502.7, "bitcoin_casascius", 1.0, 1.12, (0.5, 0.5), lieu="Pièce physique de bitcoin (Casascius, 2011)",
      sous="Objet de collection"),
    P(502.7, 509.7, "bourse_francfort2", 1.05, 1.18, (0.5, 0.5), lieu="Bourse de Francfort", sous="Allemagne"),
    A(509.7, 524.6, "facteurs", surtitre="Prudence : une seule annonce n'explique pas tout",
      facteurs=[(511.2, "Annonce OpenAI–Anthropic"), (518.5, "Anticipations économiques"),
                (520.5, "Liquidations de positions"), (521.8, "Comportement des investisseurs")]),
    A(524.6, 538.6, "verif", surtitre="Ce qu'il serait incorrect d'affirmer", items=[
        dict(t=525.0, ok=False, txt="L'IA a déjà cassé la sécurité du bitcoin"),
        dict(t=529.9, ok=False, txt="Toutes les cryptomonnaies sont devenues vulnérables"),
        dict(t=533.2, ok=True, txt="Comment ces technologies vont-elles évoluer ?")]),

    # ============================================================ 08 — CONCLUSION
    A(538.6, 543.0, "video", video="nasa_iss_extrait_1500s.mp4", debut=2, transition="noir"),
    P(543.0, 551.8, "wmf_serveurs2", 1.0, 1.15, (0.4, 0.5), (0.6, 0.5), sombre=0.15,
      lieu="Serveurs de la Wikimedia Foundation"),
    A(551.8, 565.2, "cadenas", t_demain=559.4),
    P(565.2, 572.5, "smartphone_metro", 1.0, 1.1, (0.5, 0.5)),
    A(572.5, 580.3, "mosaique", decale=True,
      panneaux=[
        dict(img="dario_amodei", legende="Entreprises", t=572.6, f=(0.55, 0.4)),
        dict(img="capitole", legende="Gouvernements", t=574.3),
        dict(img="csail", legende="Chercheurs", t=575.9)]),
    A(580.3, 586.6, "analyse", t_trouve=0.6, label="FAILLE TROUVÉE → PROTECTION RENFORCÉE", legende_ia="L'IA, des deux côtés"),
    P(586.6, 595.3, "openai_commission", 1.05, 1.15, (0.5, 0.45), lieu="Représentants d'OpenAI à la Commission européenne",
      sous="Bruxelles, septembre 2023"),
    P(595.3, 603.0, "supercalc_jupiter", 1.0, 1.15, (0.5, 0.5), (0.5, 0.4), sombre=0.25),
    P(603.0, 610.8, "usa_nuit", 1.15, 1.3, (0.6, 0.45), (0.5, 0.5)),
    A(610.8, 625.3, "globe", variante="protection", lon0=10, lat0=10, vrot=3, t_liens=0.0, pas_liens=0.1, t_cadenas=6.0, R=340,
      cx=620),
    A(625.3, 633.6, "video", video="nasa_iss_extrait_1600s.mp4", debut=2, dore=True),
    A(633.6, DUREE_TOTALE, "fin"),
]

# ------------------------------------------------------------------ textes cinétiques (aucun sous-titre)
# Calque global, indépendant des plans : un « beat » peut durer pendant un changement de plan (comme dans les
# références). Les amorces (lead) et sous-lignes sont des fragments verbatim de la narration, synchronisés mot à mot
# sur la voix ; « dit » = mot prononcé qui déclenche le mot-clé. Format complet : src/fm_kinetic.py.


def B(t, fin, **kw):
    d = dict(t=t, fin=fin)
    d.update(kw)
    return d


def CH(t, fin, num, mot, **kw):
    d = dict(t=t, fin=fin, chapitre=num, mot=mot)
    d.update(kw)
    return d


BEATS = [
    # ---------------------------------------------------------------- introduction
    B(0.0, 4.15, align="centre", y=0.5, lead="Imaginez un instant que les systèmes qui protègent", mot="VOS COMPTES\n*BANCAIRES*",
      dit="bancaires", icone=("cadenas", 0.3), lead_largeur=1300, voile=0.35),
    B(4.34, 8.3, align="gauche", lead="vos conversations privées", pills=[
        ("conversations", "✓", "Conversations privées"), ("informations", "✓", "Informations de millions d'entreprises")]),
    B(8.34, 14.9, align="centre", lead="reposent sur des", mot="CALCULS\n*MATHÉMATIQUES*", dit="calculs", barre=True,
      sous="que même les ordinateurs les plus puissants"),
    B(15.1, 20.5, align="gauche", lead="Pendant des années, cette", mot="*COMPLEXITÉ*", dit="complexité",
      sous="l'une des principales protections du monde numérique"),
    B(20.9, 25.3, drop=True, align="centre", lead="Mais aujourd'hui, une nouvelle technologie", mot="CHANGE LES\n*RÈGLES DU JEU*",
      dit="règles", voile=0.3),
    B(25.55, 27.1, align="centre", mot="L'INTELLIGENCE\n*ARTIFICIELLE*", t_mot=25.6, icone=("✱", 25.6), taille=110, voile=0.2),
    B(27.14, 31.9, align="gauche", pill_haut=(27.2, "✱", "5 décembre 2026"), lead="deux des plus grandes entreprises du secteur",
      mot="UNE ANNONCE\n*HISTORIQUE* ?", t_mot=29.2, taille=96),
    B(32.04, 38.2, align="centre", mot="OPENAI *×*\nANTHROPIC", dits=["OpenAI", "Anthropic"], taille=118,
      sous="ont publié une annonce qui a attiré l'attention", voile=0.45),
    B(46.12, 48.8, align="centre", lead="Cette annonce soulève", mot="UNE QUESTION\n*IMPORTANTE*", dit="question"),
    B(48.94, 55.0, align="gauche", x=0.585, recherche=(49.0, "L'IA peut-elle menacer Internet ?"), largeur_recherche=700,
      lead="est-elle désormais capable de remettre en cause", lead_largeur=700,
      mot="NOTRE SÉCURITÉ\n*NUMÉRIQUE* ?", dit="sécurité", taille=72, voile=0.2),
    B(55.2, 61.0, align="centre", y=0.155, mot="QUI PROTÈGE\nNOS *DONNÉES* ?", dit="données", taille=62, voile=0.0),

    # ---------------------------------------------------------------- 01
    CH(61.2, 66.9, "01", "LA SÉCURITÉ\nD'*INTERNET*"),
    B(67.4, 71.5, align="gauche", lead="Chaque jour,", mot="DES *MILLIARDS*", dit="milliards", barre=True,
      sous="de personnes utilisent Internet", taille=110),
    B(71.68, 76.85, align="gauche", lead="effectuer des paiements", pills=[
        ("paiements", "✓", "Paiements"), ("bancaire", "✓", "Comptes bancaires"),
        ("confidentielles", "✓", "Informations confidentielles")]),
    B(76.94, 84.1, align="gauche", lead="une technologie appelée cryptographie", mot="LE CHIFFREMENT\n*NUMÉRIQUE*",
      dit="cryptographie", icone=("cadenas", "cryptographie"), taille=92),
    B(97.44, 106.6, align="gauche", lead="C'est ce mécanisme qui contribue à protéger", pills=[
        ("transactions", "→", "Transactions bancaires"), ("mots", "→", "Mots de passe"),
        ("communications", "→", "Communications privées"), ("services", "→", "Services numériques")]),
    B(106.78, 112.1, align="centre", lead="Sans cette protection,", mot="LA *CONFIANCE*", dit="confiance", taille=130,
      barre=True, sous="serait profondément fragilisée"),
    B(123.78, 130.0, align="gauche", lead="C'est précisément sur ce terrain que", mot="LES PROGRÈS\nDE L'*IA*", dit="progrès",
      sous="commencent à attirer l'attention"),

    # ---------------------------------------------------------------- 02
    CH(130.4, 136.2, "02", "L'*ANNONCE*"),
    B(171.42, 174.1, align="centre", lead="Et c'est là que se trouve", mot="LE VÉRITABLE\n*CHANGEMENT*", dit="véritable"),
    B(174.24, 180.2, align="gauche", lead="ne sert plus seulement à", pills=[
        ("rédiger", "✓", "Rédiger des textes"), ("générer", "✓", "Générer des images"),
        ("répondre", "✓", "Répondre à des questions")]),
    B(180.42, 188.4, align="gauche", lead="Elle devient également", mot="UN OUTIL\nDE *RECHERCHE*", dit="outil", taille=110,
      sous="capable d'aider les spécialistes à analyser"),
    B(189.12, 192.9, align="gauche", lead="Cette capacité peut représenter", mot="UNE *AVANCÉE*", dit="avancée",
      sous="pour la sécurité mondiale"),
    B(193.32, 202.2, drop=True, align="gauche", lead="Mais elle peut aussi devenir préoccupante", mot="UNE NOUVELLE\n*VULNÉRABILITÉ* ?",
      dit="malveillants", icone=("!", "malveillants"), taille=90,
      sous="si des acteurs malveillants utilisent des technologies similaires"),
    B(207.4, 211.1, align="droite", lead="et renforcé les protections", mot="PROTECTIONS\n*RENFORCÉES*", dit="protections",
      icone=("cadenas", "protections"), sous="autour de leurs modèles les plus avancés", taille=92),
    B(224.8, 230.7, align="gauche", pill_haut=(224.9, "!", "Selon les deux entreprises"), mot="PAS DE MENACE\n*IMMÉDIATE*",
      dit="immédiate", sous="pour le grand public", taille=96),

    # ---------------------------------------------------------------- 03
    CH(231.0, 239.5, "03", "LES RISQUES POUR\nLE MONDE *NUMÉRIQUE*", taille=84),
    B(239.92, 243.1, align="centre", lead="Elle se trouve au cœur de", mot="L'ÉCONOMIE\n*NUMÉRIQUE*", dit="économie"),
    B(259.5, 263.35, align="gauche", pill_haut=(259.55, "!", "Scénario hypothétique"),
      lead="si des systèmes de paiement devenaient moins fiables", lead_largeur=760,
      mot="LA SÉCURITÉ DE\nNOTRE *ARGENT*", dit="paiement", taille=78),
    B(263.46, 265.85, align="droite", pill_haut=(263.5, "!", "Scénario hypothétique"),
      lead="si des informations confidentielles étaient", mot="DONNÉES\n*EXPOSÉES* ?", dit="exposées", taille=96),
    B(265.78, 270.7, align="centre", pill_haut=(265.8, "!", "Scénario hypothétique"),
      lead="ou si les entreprises perdaient la capacité de garantir", lead_largeur=1100,
      mot="LA *CONFIDENTIALITÉ*\nDES ÉCHANGES ?", dit="confidentialité", taille=86),
    B(270.86, 279.2, align="gauche", lead="Ce n'est pas ce qui vient d'être annoncé", mot="UN RISQUE\nÀ *PRÉVENIR*", dit="risque",
      icone=("!", "risque"), sous="que les spécialistes de la cybersécurité cherchent à prévenir"),

    # ---------------------------------------------------------------- 04
    CH(279.6, 286.6, "04", "L'INFORMATIQUE\n*QUANTIQUE*"),
    B(286.96, 289.8, align="centre", lead="les chercheurs travaillent sur des ordinateurs quantiques", lead_largeur=1100,
      mot="LA PROCHAINE *RÉVOLUTION*\nDU CALCUL", dit="ordinateurs", taille=84),
    B(297.54, 304.2, align="gauche", lead="À terme, certains de ces ordinateurs pourraient remettre en question", lead_largeur=760,
      mot="LA *CRYPTOGRAPHIE*\nACTUELLE", dit="cryptographie", taille=80),
    B(304.32, 312.6, align="centre", lead="Il ne faut pas confondre", mot="DEUX TECHNOLOGIES\n*DIFFÉRENTES*", dit="technologies",
      taille=88, voile=0.7),
    B(350.48, 355.1, align="droite", lead="Les autorités américaines encouragent une transition", lead_largeur=760,
      chiffre="3", t_chiffre=351.7, barre=True, sous="normes post-quantiques déjà publiées", sous_sync=False,
      note="NIST · FIPS 203, 204 et 205 · août 2024"),
    B(355.24, 359.4, align="centre", y=0.47, bulles=[("sam_altman", "Sam Altman · OpenAI"), ("dario_amodei", "Dario Amodei · Anthropic")],
      t_bulles=[355.3, 355.6], mot="SOUTIENNENT LA *TRANSITION*", t_mot=355.9, taille=70, voile=0.2),
    B(359.52, 369.0, align="gauche", lead="Le véritable enjeu", mot="PRÉPARER LES\n*INFRASTRUCTURES*", dit="préparer",
      sous="qui seront utilisées pendant les prochaines décennies", taille=88),
    B(369.18, 374.0, align="centre", lead="Et cette transition pourrait représenter", mot="UN IMMENSE\n*CHANTIER*", dit="immense",
      taille=112),
    B(383.96, 388.4, align="gauche", lead="Cela nécessitera", pills=[
        ("temps", "✓", "Du temps"), ("investissements", "✓", "Des investissements"),
        ("coordination", "✓", "Une coordination internationale")]),
    B(391.98, 395.3, align="gauche", lead="Une transaction peut être effectuée depuis", mot="*KINSHASA*", dit="Kinshasa",
      taille=120, barre=True),
    B(402.9, 412.3, align="centre", lead="La sécurité de cet ensemble dépend donc de nombreux acteurs", lead_largeur=1100,
      mot="AUCUN PAYS\nNE PEUT LE PROTÉGER *SEUL*", dit="aucun", taille=76, voile=0.55),

    # ---------------------------------------------------------------- 05
    CH(412.7, 415.5, "05", "LA COURSE\n*TECHNOLOGIQUE*"),
    B(415.58, 421.8, align="gauche", mot="QUI MAÎTRISERA\nLES TECHNOLOGIES\nDE *DEMAIN* ?", dits=["maîtrisera", "technologies", "demain"],
      taille=80),
    B(421.94, 430.5, align="gauche", lead="Les grandes puissances investissent déjà massivement", lead_largeur=800, pills=[
        ("intelligence", "→", "Intelligence artificielle"), ("semi", "→", "Semi-conducteurs"),
        ("infrastructures", "→", "Infrastructures informatiques"), ("cybersécurité", "→", "Cybersécurité")]),
    B(430.58, 436.5, align="gauche", lead="La maîtrise de ces technologies devient un enjeu", pills_dir="ligne", pills=[
        ("économique", None, "Économique"), ("scientifique", None, "Scientifique"), ("géopolitique", None, "Géopolitique")],
      lead_largeur=1000),
    B(444.56, 452.2, drop=True, align="centre", y=0.7, lead="La sécurité numérique devient ainsi une question de souveraineté",
      lead_largeur=1100, mot="QUI CONTRÔLE NOTRE\n*AVENIR NUMÉRIQUE* ?", t_mot=448.0, taille=80, voile=0.6),
    B(452.4, 456.3, align="droite", lead="pourraient se retrouver davantage", mot="LE RISQUE DE LA\n*DÉPENDANCE*", dit="dépendant",
      taille=80),

    # ---------------------------------------------------------------- 06
    CH(456.6, 460.4, "06", "L'AFRIQUE ET LA\nSOUVERAINETÉ *NUMÉRIQUE*", taille=80),
    B(460.78, 466.0, align="gauche", pills=[
        ("mobiles", "✓", "Services bancaires mobiles"), ("plateformes", "✓", "Plateformes de paiement"),
        ("télécommunications", "✓", "Télécommunications"), ("publics", "✓", "Services publics numériques")]),
    B(466.16, 469.2, align="gauche", lead="prennent une place croissante dans les", mot="ÉCONOMIES\n*AFRICAINES*", dit="africaines",
      taille=100),
    B(478.86, 485.0, align="gauche", lead="des systèmes capables de protéger", pills_dir="ligne", pills=[
        ("données", None, "Données"), ("transactions", None, "Transactions"), ("confiance", "✓", "Confiance")]),

    # ---------------------------------------------------------------- 07
    CH(485.2, 489.9, "07", "LES MARCHÉS\nSOUS *PRESSION*"),
    B(490.2, 496.5, align="gauche", lead="Le bitcoin et d'autres crypto-monnaies ont subi", mot="UNE FORTE\n*PRESSION*",
      dit="pression", icone=("↓", "pression"), sous="au début du mois de décembre", taille=104),
    B(496.6, 502.5, align="droite", lead="dans un contexte de préoccupation", mot="SÉCURITÉ\n*CRYPTOGRAPHIQUE*",
      dit="cryptographique", taille=84),
    B(502.68, 509.5, align="gauche", lead="Certains investisseurs se sont interrogés sur la", mot="RÉSISTANCE\nÀ LONG *TERME* ?",
      dit="résistance", taille=96),

    # ---------------------------------------------------------------- 08
    CH(538.7, 542.8, "08", "LA *LEÇON*", taille=120),
    B(543.0, 551.6, align="centre", lead="nous avons considéré la sécurité informatique comme", lead_largeur=1100,
      mot="UNE PROTECTION\n*INVISIBLE*", dit="invisible", taille=108, sous="qui fonctionnaient en arrière-plan"),
    B(565.22, 572.3, align="gauche", lead="Cela ne signifie pas que nous devons", pills=[
        ("abandonner", "✕", "Abandonner Internet"), ("cesser", "✕", "Cesser d'utiliser les banques en ligne"),
        ("peur", "✕", "Avoir peur de chaque nouvelle IA")]),
    B(572.5, 580.1, align="centre", y=0.16, mot="ANTICIPER\nLES *RISQUES*", dit="anticiper", taille=62, voile=0.0),
    B(586.64, 595.1, align="gauche", lead="Tout dépendra", pills=[
        ("capacités", "→", "Des capacités développées"), ("règles", "→", "Des règles mises en place"),
        ("États", "→", "Des choix des États et des entreprises")]),
    B(595.28, 602.8, align="centre", lead="Nous entrons dans une période où", mot="LA PUISSANCE\n*TECHNOLOGIQUE*", dit="puissance",
      sous="ne se mesurera plus uniquement", taille=104),
    B(602.98, 610.6, align="gauche", lead="Elle se mesurera également à la capacité de", pills=[
        ("contrôler", "✓", "Les contrôler"), ("protéger", "✓", "Protéger les infrastructures")]),
    B(610.78, 625.0, drop=True, align="gauche", x=0.56, lead="La question n'est donc pas simplement de savoir si", lead_largeur=760,
      mot="L'IA PEUT\nMENACER\n*INTERNET* ?", dit="menacer", taille=72,
      swap=("renforcer", "RENFORCER\nSA *SÉCURITÉ*\nAUSSI VITE ?"), voile=0.2),
    B(625.28, 633.4, align="centre", lead="Car dans les années à venir,", mot="LA CONFIANCE\n*NUMÉRIQUE*", dit="confiance", taille=116,
      barre=True, sous="l'un des enjeux les plus importants de notre économie"),
]


# ------------------------------------------------------------------ substitutions si un visuel n'a pas pu être téléchargé
# (même contexte, jamais présenté comme autre chose : la légende « lieu » du plan est alors retirée)
SUBSTITUTS = {
    "smartphone_messages": ["smartphone_metro", "smartphone_main_cc0"],
    "smartphone_main_cc0": ["smartphone_metro", "smartphone_messages"],
    "smartphone_metro": ["smartphone_main_cc0", "smartphone_messages"],
    "circuit_macro": ["switch_cables", "wafer"],
    "supercalc_fermi": ["supercalc_jupiter", "racks_datacenter"],
    "supercalc_jupiter": ["supercalc_fermi", "racks_datacenter"],
    "nersc_technicien": ["racks_datacenter", "wmf_serveurs"],
    "nersc_baie_arriere": ["racks_datacenter", "wmf_serveurs2"],
    "racks_datacenter": ["racks_amravati", "wmf_serveurs"],
    "racks_amravati": ["racks_datacenter", "wmf_serveurs"],
    "wmf_serveurs": ["wmf_serveurs2", "racks_datacenter"],
    "wmf_serveurs2": ["wmf_serveurs", "racks_amravati"],
    "dario_amodei": [], "sam_altman": [], "openai_loupe": [], "openai_commission": ["berlaymont"],
    "enigma": ["circuit_macro"],
    "paiement_sans_contact": ["terminal_paiement", "guichet_atm"],
    "terminal_paiement": ["paiement_sans_contact", "guichet_atm"],
    "guichet_atm": ["terminal_paiement", "paiement_sans_contact"],
    "hopital_couloir": ["hopital_poste"], "hopital_poste": ["hopital_couloir"],
    "bourse_francfort": ["bourse_francfort2", "bourse_nyse"], "bourse_francfort2": ["bourse_francfort", "bourse_nyse"],
    "bourse_nyse": ["bourse_francfort", "bourse_francfort2"],
    "port_conteneurs": ["bourse_francfort"],
    "ibm_q_fraunhofer": ["ibm_q_installation", "ibm_q_yorktown"], "ibm_q_installation": ["ibm_q_fraunhofer", "ibm_q_yorktown"],
    "ibm_q_yorktown": ["ibm_q_fraunhofer", "ibm_q_installation"], "sycamore": ["ibm_q_fraunhofer"],
    "nist_campus": ["capitole"], "capitole": ["nist_campus"], "berlaymont": ["openai_commission"],
    "pudong_nuit": ["shenzhen"], "shenzhen": ["pudong_nuit"], "wafer": ["wafer_chercheur", "circuit_macro"],
    "wafer_chercheur": ["wafer"], "mpesa_nairobi": ["mpesa_arusha"], "mpesa_arusha": ["mpesa_nairobi"],
    "antenne_afrique": ["teraco_isando"], "nairobi_skyline": ["kinshasa_boulevard"],
    "kinshasa_boulevard": ["kinshasa_2013"], "kinshasa_2013": ["kinshasa_boulevard"],
    "teraco_isando": ["racks_amravati", "racks_datacenter"], "cable_ifriqiya": ["switch_cables"],
    "bitcoin_main": ["bitcoin_casascius"], "bitcoin_casascius": ["bitcoin_main"],
    "clavier_cc0": ["nersc_technicien"], "noc_batelco": ["nersc_technicien", "racks_datacenter"],
    "switch_cables": ["wmf_serveurs2"], "csail": ["ibm_q_installation"],
    "usa_nuit": ["asie_nuit"], "asie_nuit": ["usa_nuit"], "afrique_satellite": ["terre_apollo17"],
}
