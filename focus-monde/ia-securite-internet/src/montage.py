"""Découpage du documentaire — FOCUS MONDE · « L'IA peut-elle menacer Internet ? »

Chaque plan est calé sur les horodatages de la voix off (analyse/transcription.json).
t0 / t1 : bornes du plan en secondes. Les textes à l'écran (« textes ») utilisent des temps absolus.

Types : photo · video · mosaique · globe · ia · analyse · chiffrement · maths · verif · chrono · flux ·
        quantique · comparaison · pqc · carte · facteurs · cadenas · fin

Champs communs :
  lieu / sous   étiquette en haut à gauche (lieu, légende factuelle de la photo)
  textes        surimpressions : {"type": "titre"|"mots"|"tag"|"chapitre", "t": début, "fin": fin, ...}
  transition    "fondu" (défaut, 0,5 s) · "coupe" · "noir" (passage par le bleu nuit)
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
    A(25.5, 27.2, "ia", textes=[dict(type="titre", t=25.6, fin=27.4, txt="L'intelligence\nartificielle", taille=92)]),
    P(27.2, 32.0, "racks_datacenter", 1.0, 1.1, (0.5, 0.5), sombre=0.35,
      textes=[dict(type="titre", t=27.6, fin=32.0, txt="5 décembre 2026", sur="L'annonce", taille=104)]),
    P(32.0, 34.4, "openai_loupe", 1.05, 1.15, (0.5, 0.5),
      textes=[dict(type="mots", t=32.1, fin=34.4, txt="OPENAI", taille=110)]),
    P(34.4, 39.0, "dario_amodei", 1.0, 1.1, (0.55, 0.4), lieu="Dario Amodei, dirigeant d'Anthropic", sous="TechCrunch Disrupt, 2023",
      textes=[dict(type="mots", t=34.5, fin=38.9, txt="ANTHROPIC", taille=110, x=0.32)]),
    A(39.0, 46.1, "analyse", t_trouve=3.2, label="FAIBLESSE DÉTECTÉE", legende_ia="Chercheurs + IA"),
    P(46.1, 48.9, "nersc_baie_arriere", 1.0, 1.1, (0.5, 0.35), (0.5, 0.6), lieu="Centre de calcul NERSC", sous="Berkeley, États-Unis"),
    A(48.9, 55.1, "globe", variante="fissure", lon0=0, lat0=20, vrot=3, t_liens=0.0, pas_liens=0.05, t_cadenas=0.2, t_fissure=3.3,
      cx=640, R=380,
      textes=[dict(type="titre", t=49.2, fin=55.1, txt="L'IA peut-elle\nmenacer\nInternet ?", taille=84, x=1140, y=330,
                   align="gauche", voile=0.0)]),
    A(55.1, 61.1, "mosaique", panneaux=[
        dict(img="wmf_serveurs2", legende="Nos données", t=55.4),
        dict(img="terminal_paiement", legende="Notre argent", t=58.5, f=(0.5, 0.45)),
        dict(img="smartphone_metro", legende="Nos communications", t=59.9, f=(0.5, 0.5))]),

    # ============================================================ 01 — LA SÉCURITÉ D'INTERNET
    P(61.1, 67.4, "wmf_serveurs", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), sombre=0.25, transition="noir",
      textes=[dict(type="chapitre", t=61.4, fin=67.0, num="01", txt="La sécurité\nd'Internet")]),
    P(67.4, 71.6, "usa_nuit", 1.0, 1.15, (0.55, 0.5), (0.65, 0.45), lieu="Les États-Unis la nuit", sous="NASA Earth Observatory, 2012",
      textes=[dict(type="tag", t=67.6, fin=71.5, txt="DES MILLIARDS D'UTILISATEURS CHAQUE JOUR")]),
    P(71.6, 77.0, "paiement_sans_contact", 1.0, 1.12, (0.5, 0.45), cadre=True, pos=0.66,
      textes=[dict(type="liste", t=71.7, fin=76.9, x=0.08, items=[(71.7, "Paiements"), (72.6, "Comptes bancaires"),
                                                                  (74.2, "Informations confidentielles")])]),
    P(77.0, 84.3, "enigma", 1.0, 1.15, (0.45, 0.5), (0.55, 0.45), lieu="Machine Enigma", sous="Collection de l'armée suisse",
      textes=[dict(type="titre", t=78.6, fin=84.0, txt="La cryptographie", taille=96, y=780, sur="Une technologie")]),
    A(84.3, 97.4, "chiffrement"),
    P(97.4, 106.8, "nersc_technicien", 1.0, 1.12, (0.5, 0.45), sombre=0.3,
      textes=[dict(type="liste", t=97.5, fin=106.7, x=0.08, items=[(97.6, "Transactions bancaires"), (101.8, "Mots de passe"),
                                                                    (103.2, "Communications privées"), (104.8, "Services numériques")])]),
    P(106.8, 112.3, "guichet_atm", 1.0, 1.12, (0.5, 0.5), sat=0.6,
      textes=[dict(type="mots", t=108.1, fin=112.2, txt="LA CONFIANCE", taille=96)]),
    A(112.3, 123.8, "maths", t2=4.8),
    A(123.8, 130.3, "ia", textes=[dict(type="tag", t=124.2, fin=130.0, txt="LES PROGRÈS DE L'IA ATTIRENT L'ATTENTION")]),

    # ============================================================ 02 — L'ANNONCE
    P(130.3, 136.5, "openai_commission", 1.0, 1.1, (0.5, 0.45), sombre=0.45, transition="noir",
      textes=[dict(type="chapitre", t=130.5, fin=136.3, num="02", txt="L'annonce")]),
    A(136.5, 143.9, "analyse", t_trouve=1.0, label="MÉCANISMES CRYPTOGRAPHIQUES", legende_ia="Modèles non commercialisés"),
    A(143.9, 161.6, "verif", surtitre="Ce que disent les deux entreprises", items=[
        dict(t=146.1, ok=False, txt="L'ensemble d'Internet aurait été piraté"),
        dict(t=149.9, ok=False, txt="Des comptes bancaires ou des conversations compromis"),
        dict(t=156.0, ok=True, txt="Des faiblesses mathématiques qui existaient déjà")]),
    A(161.6, 171.4, "analyse", t_trouve=4.9, label="FAIBLESSE PRÉSENTE DEPUIS LONGTEMPS", legende_ia="Un outil de détection"),
    P(171.4, 180.4, "clavier_cc0", 1.0, 1.12, (0.5, 0.5), sombre=0.3,
      textes=[dict(type="titre", t=171.6, fin=174.2, txt="Le véritable changement", taille=84),
              dict(type="liste", t=174.4, fin=180.3, x=0.08, items=[(174.5, "Rédiger des textes"), (177.5, "Générer des images"),
                                                                     (178.6, "Répondre à des questions")])]),
    P(180.4, 189.1, "supercalc_jupiter", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), lieu="Supercalculateur JUPITER",
      sous="Forschungszentrum Jülich (Allemagne)",
      textes=[dict(type="tag", t=180.6, fin=189.0, txt="UN OUTIL DE RECHERCHE")]),
    A(189.1, 193.3, "globe", variante="protection", lon0=60, lat0=15, vrot=4, t_liens=0.0, pas_liens=0.1, t_cadenas=0.3),
    P(193.3, 202.4, "nersc_baie_arriere", 1.15, 1.3, (0.5, 0.7), (0.5, 0.4), sat=0.5, sombre=0.25,
      textes=[dict(type="mots", t=195.7, fin=202.2, txt="ACTEURS MALVEILLANTS", taille=80)]),
    A(202.4, 207.4, "carte", cams=[(202.4, -98, 39, 70), (207.4, -95, 39, 60)], surbr=[("usa", 202.6, 999)],
      villes=[("washington", 203.5, "Washington", "d")], surtitre="Signalement aux autorités américaines"),
    P(207.4, 211.3, "racks_datacenter", 1.1, 1.22, (0.5, 0.5), (0.4, 0.5),
      textes=[dict(type="tag", t=207.6, fin=211.2, txt="PROTECTIONS RENFORCÉES AUTOUR DES MODÈLES")]),
    A(211.3, 221.9, "chrono", surtitre="Calendrier annoncé", jalons=[(211.6, "5 déc. 2026", "Annonce commune\nd'OpenAI et d'Anthropic"),
                                                                    (218.1, "1er sem. 2027", "Objectif de migration vers\nde nouvelles protections")]),
    P(221.9, 230.9, "smartphone_main_cc0", 1.0, 1.1, (0.5, 0.5),
      textes=[dict(type="tag", t=225.0, fin=230.8, txt="SELON LES DEUX ENTREPRISES : PAS DE MENACE IMMÉDIATE POUR LE GRAND PUBLIC")]),

    # ============================================================ 03 — LES RISQUES
    A(230.9, 239.9, "globe", variante="intro", lon0=-40, lat0=25, vrot=6, t_liens=0.2, pas_liens=0.15, transition="noir",
      textes=[dict(type="chapitre", t=231.2, fin=239.6, num="03", txt="Les risques pour\nle monde numérique")]),
    P(239.9, 243.2, "bourse_francfort", 1.0, 1.1, (0.5, 0.5), lieu="Bourse de Francfort", sous="Allemagne"),
    A(243.2, 259.5, "flux", surtitre="Au cœur de l'économie numérique", t_faille=252.3, i_faille=2,
      acteurs=[(243.3, "BANQUES"), (244.5, "ADMINISTRATIONS"), (245.0, "HÔPITAUX"), (246.3, "COMMERCE EN LIGNE"),
               (247.4, "INFRASTRUCTURES")]),
    P(259.5, 263.4, "terminal_paiement", 1.0, 1.1, (0.5, 0.45), cadre=True, pos=0.62,
      textes=[dict(type="tag", t=259.6, fin=270.8, txt="SCÉNARIO HYPOTHÉTIQUE")]),
    P(263.4, 266.0, "hopital_poste", 1.0, 1.1, (0.5, 0.5), cadre=True, pos=0.4,
      textes=[dict(type="tag", t=263.4, fin=266.0, txt="SCÉNARIO HYPOTHÉTIQUE")]),
    P(266.0, 270.9, "port_conteneurs", 1.0, 1.12, (0.45, 0.5), (0.6, 0.5),
      textes=[dict(type="tag", t=266.0, fin=270.8, txt="SCÉNARIO HYPOTHÉTIQUE")]),
    P(270.9, 279.5, "noc_batelco", 1.0, 1.12, (0.5, 0.5), sombre=0.3, lieu="Centre de supervision réseau", sous="Batelco, Bahreïn",
      textes=[dict(type="titre", t=271.1, fin=279.3, txt="Ce n'est pas ce qui\na été annoncé", taille=72,
                   sur="Un risque à prévenir")]),

    # ============================================================ 04 — L'INFORMATIQUE QUANTIQUE
    P(279.5, 286.9, "ibm_q_fraunhofer", 1.0, 1.12, (0.5, 0.5), sombre=0.25, transition="noir",
      lieu="IBM Quantum System One", sous="Ehningen (Allemagne)",
      textes=[dict(type="chapitre", t=279.8, fin=286.6, num="04", txt="L'informatique\nquantique")]),
    P(286.9, 289.9, "ibm_q_installation", 1.0, 1.1, (0.5, 0.5), lieu="Installation d'un ordinateur quantique",
      sous="Ingénieurs d'IBM, Ehningen"),
    A(289.9, 297.5, "quantique", t_q=291.9),
    P(297.5, 304.3, "ibm_q_yorktown", 1.0, 1.1, (0.5, 0.45), cadre=True, pos=0.66, lieu="IBM Quantum System One",
      sous="Centre de recherche Thomas J. Watson (États-Unis)",
      textes=[dict(type="liste", t=297.6, fin=304.2, x=0.08, items=[(297.6, "À terme…"), (300.8, "une menace pour certaines\nméthodes actuelles")])]),
    A(304.3, 332.4, "comparaison", t_croise=328.0,
      ia=[(312.9, "Découvrir des faiblesses\nmathématiques"), (317.1, "Analyser des systèmes\ncomplexes")],
      qu=[(320.1, "De nouvelles capacités\nde calcul"), (324.7, "Pourrait fragiliser certaines\nprotections actuelles")],
      textes=[dict(type="titre", t=304.6, fin=312.6, txt="Deux technologies\ndifférentes", taille=84, voile=0.75)]),
    A(332.4, 350.5, "pqc", t_titre=337.6, t_titre_fin=342.6, t_onde=342.9),
    P(350.5, 355.2, "nist_campus", 1.0, 1.12, (0.5, 0.5), lieu="NIST, Gaithersburg (États-Unis)",
      sous="Institut national des normes et de la technologie",
      textes=[dict(type="tag", t=351.4, fin=355.1, txt="NORMES POST-QUANTIQUES · NIST, AOÛT 2024")]),
    P(355.2, 359.5, "sam_altman", 1.0, 1.08, (0.5, 0.4), cadre=True, pos=0.68, lieu="Sam Altman, dirigeant d'OpenAI",
      sous="TechCrunch Disrupt, 2019",
      textes=[dict(type="liste", t=355.3, fin=359.4, x=0.08, items=[(355.3, "OpenAI et Anthropic"), (356.5, "soutiennent la transition")])]),
    P(359.5, 364.4, "cable_ifriqiya", 1.0, 1.12, (0.5, 0.5), lieu="Atterrissement du câble sous-marin Ifriqiya",
      sous="Bizerte (Tunisie)"),
    P(364.4, 369.2, "racks_amravati", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), lieu="Centre de données", sous="Amravati (Inde)",
      textes=[dict(type="tag", t=364.5, fin=369.1, txt="LES INFRASTRUCTURES DES PROCHAINES DÉCENNIES")]),
    P(369.2, 374.2, "teraco_isando", 1.0, 1.12, (0.5, 0.5), sombre=0.3, lieu="Centre de données Teraco",
      sous="Isando, Johannesburg (Afrique du Sud)",
      textes=[dict(type="titre", t=369.4, fin=374.0, txt="Un immense chantier", taille=88, sur="La transition")]),
    A(374.2, 383.9, "mosaique", panneaux=[
        dict(img="bourse_francfort2", legende="Banques", t=374.3),
        dict(img="antenne_afrique", legende="Télécommunications", t=375.2),
        dict(img="berlaymont", legende="Administrations", t=376.9),
        dict(img="wmf_serveurs", legende="Plateformes", t=378.4)]),
    A(383.9, 388.6, "globe", variante="intro", lon0=20, lat0=10, vrot=6, t_liens=0.0, pas_liens=0.12, eclat=0.8,
      textes=[dict(type="liste", t=384.0, fin=388.5, x=0.06, items=[(384.0, "Du temps"), (385.5, "Des investissements"),
                                                                     (386.3, "Une coordination\ninternationale")])]),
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
             ("sao_paulo", "new_york"), ("le_caire", "marseille"), ("dakar", "sao_paulo"), ("shanghai", "singapour")],
      textes=[dict(type="tag", t=407.1, fin=412.4, txt="AUCUN PAYS NE PEUT, À LUI SEUL, PROTÉGER LE RÉSEAU MONDIAL")]),

    # ============================================================ 05 — LA COURSE TECHNOLOGIQUE
    P(412.6, 421.9, "pudong_nuit", 1.0, 1.12, (0.4, 0.5), (0.6, 0.5), sombre=0.3, transition="noir",
      lieu="Pudong, Shanghai", sous="Chine",
      textes=[dict(type="chapitre", t=412.8, fin=416.0, num="05", txt="La course\ntechnologique mondiale"),
              dict(type="titre", t=416.2, fin=421.7, txt="Qui maîtrisera\nles technologies de demain ?", taille=72)]),
    P(421.9, 425.9, "supercalc_jupiter", 1.12, 1.25, (0.6, 0.5), (0.45, 0.5),
      textes=[dict(type="tag", t=422.0, fin=425.8, txt="INTELLIGENCE ARTIFICIELLE")]),
    P(425.9, 428.6, "wafer", 1.0, 1.15, (0.5, 0.5), lieu="Tranche de silicium", sous="Semi-conducteurs",
      textes=[dict(type="tag", t=426.0, fin=428.5, txt="SEMI-CONDUCTEURS")]),
    P(428.6, 430.6, "switch_cables", 1.05, 1.15, (0.5, 0.5),
      textes=[dict(type="tag", t=428.7, fin=430.5, txt="INFRASTRUCTURES · CYBERSÉCURITÉ")]),
    P(430.6, 436.6, "shenzhen", 1.0, 1.12, (0.45, 0.55), (0.6, 0.5), sombre=0.2, lieu="Shenzhen", sous="Chine",
      textes=[dict(type="liste", t=431.0, fin=436.5, x=0.08, items=[(432.0, "Économique"), (434.6, "Scientifique"),
                                                                     (435.2, "Géopolitique")])]),
    A(436.6, 448.4, "carte", cams=[(436.6, 20, 30, 330), (448.4, 25, 30, 300)],
      surbr=[("usa", 436.7, 999), ("chine", 437.9, 999), ("ue", 438.4, 999)],
      pays_labels=[("usa", 436.8, (39, -100), "États-Unis", "b"), ("chine", 438.0, (35, 103), "Chine", "b"),
                   ("ue", 438.5, (49, 12), "Union européenne", "h")],
      textes=[dict(type="titre", t=444.6, fin=448.3, txt="La souveraineté numérique", taille=80, voile=0.55)]),
    P(448.4, 456.5, "asie_nuit", 1.15, 1.3, (0.7, 0.4), (0.5, 0.5), sat=0.6, sombre=0.2,
      textes=[dict(type="tag", t=448.6, fin=456.3, txt="LE RISQUE DE LA DÉPENDANCE TECHNOLOGIQUE")]),

    # ============================================================ 06 — L'AFRIQUE
    P(456.5, 460.6, "afrique_satellite", 1.0, 1.15, (0.5, 0.45), sombre=0.25, transition="noir",
      lieu="L'Afrique vue par le satellite Suomi NPP", sous="NASA / NOAA",
      textes=[dict(type="chapitre", t=456.7, fin=460.4, num="06", txt="L'Afrique et la\nsouveraineté numérique")]),
    P(460.6, 463.6, "mpesa_nairobi", 1.0, 1.12, (0.5, 0.5), lieu="Agent de paiement mobile M-Pesa", sous="Nairobi, Kenya",
      textes=[dict(type="tag", t=460.7, fin=463.5, txt="SERVICES BANCAIRES MOBILES · PAIEMENTS")]),
    P(463.6, 466.2, "antenne_afrique", 1.0, 1.1, (0.5, 0.4), cadre=True, pos=0.64, lieu="Mât de télécommunication",
      sous="Afrique",
      textes=[dict(type="liste", t=463.7, fin=466.1, x=0.08, items=[(463.7, "Télécommunications"), (464.6, "Services publics\nnumériques")])]),
    P(466.2, 469.3, "nairobi_skyline", 1.0, 1.1, (0.4, 0.5), (0.6, 0.5), lieu="Nairobi", sous="Kenya"),
    A(469.3, 478.9, "carte", cams=[(469.3, 18, -1, 140), (478.9, 18, -1, 128)], surbr=[("afrique", 469.4, 999)],
      villes=[("kinshasa", 469.8, "Kinshasa", "d"), ("lagos", 470.3, "Lagos", "h"), ("nairobi", 470.8, "Nairobi", "d"),
              ("dakar", 471.2, "Dakar", "g"), ("johannesburg", 471.6, "Johannesburg", "d"), ("le_caire", 472.0, "Le Caire", "d"),
              ("abidjan", 472.4, "Abidjan", "b"), ("addis_abeba", 472.8, "Addis-Abeba", "d")],
      liaisons=[("kinshasa", "nairobi", 473.2), ("lagos", "kinshasa", 473.5), ("dakar", "abidjan", 473.8),
                ("johannesburg", "kinshasa", 474.1), ("le_caire", "addis_abeba", 474.4), ("abidjan", "lagos", 474.7)],
      surtitre="Connecter, et protéger"),
    P(478.9, 485.1, "kinshasa_2013", 1.0, 1.12, (0.45, 0.5), (0.6, 0.5), lieu="Kinshasa, RD Congo", sous="Boulevard du 30 Juin, 2013",
      textes=[dict(type="liste", t=480.0, fin=485.0, x=0.08, items=[(481.9, "Données"), (483.4, "Transactions"),
                                                                     (484.0, "Confiance")])]),

    # ============================================================ 07 — LES MARCHÉS
    P(485.1, 490.2, "bourse_nyse", 1.0, 1.12, (0.5, 0.5), transition="noir", lieu="Bourse de New York", sous="Wall Street",
      textes=[dict(type="chapitre", t=485.3, fin=490.0, num="07", txt="Les marchés\nsous pression")]),
    P(490.2, 496.6, "bitcoin_main", 1.0, 1.15, (0.5, 0.5), (0.45, 0.45),
      textes=[dict(type="tag", t=490.3, fin=496.5, txt="BITCOIN · FORTE PRESSION DÉBUT DÉCEMBRE")]),
    P(496.6, 502.7, "bitcoin_casascius", 1.0, 1.12, (0.5, 0.5), lieu="Pièce physique de bitcoin (Casascius, 2011)",
      sous="Objet de collection"),
    P(502.7, 509.7, "bourse_francfort2", 1.05, 1.18, (0.5, 0.5), lieu="Bourse de Francfort", sous="Allemagne",
      textes=[dict(type="tag", t=502.8, fin=509.6, txt="DES INVESTISSEURS S'INTERROGENT")]),
    A(509.7, 524.6, "facteurs", surtitre="Prudence : une seule annonce n'explique pas tout",
      facteurs=[(511.2, "Annonce OpenAI–Anthropic"), (518.5, "Anticipations économiques"),
                (520.5, "Liquidations de positions"), (521.8, "Comportement des investisseurs")]),
    A(524.6, 538.6, "verif", surtitre="Ce qu'il serait incorrect d'affirmer", items=[
        dict(t=525.0, ok=False, txt="L'IA a déjà cassé la sécurité du bitcoin"),
        dict(t=529.9, ok=False, txt="Toutes les cryptomonnaies sont devenues vulnérables"),
        dict(t=533.2, ok=True, txt="Comment ces technologies vont-elles évoluer ?")]),

    # ============================================================ 08 — CONCLUSION
    A(538.6, 543.0, "video", video="nasa_iss_extrait_1500s.mp4", debut=2, transition="noir",
      textes=[dict(type="chapitre", t=538.8, fin=542.8, num="08", txt="La leçon")]),
    P(543.0, 551.8, "wmf_serveurs2", 1.0, 1.15, (0.4, 0.5), (0.6, 0.5), sombre=0.15,
      lieu="Serveurs de la Wikimedia Foundation", sous="Une protection invisible, en arrière-plan"),
    A(551.8, 565.2, "cadenas", t_demain=559.4),
    P(565.2, 572.5, "smartphone_metro", 1.0, 1.1, (0.5, 0.5),
      textes=[dict(type="tag", t=565.4, fin=572.3, txt="PAS DE RAISON DE CÉDER À LA PEUR")]),
    A(572.5, 580.3, "mosaique", panneaux=[
        dict(img="dario_amodei", legende="Entreprises", t=572.6, f=(0.55, 0.4)),
        dict(img="capitole", legende="Gouvernements", t=574.3),
        dict(img="csail", legende="Chercheurs", t=575.9)]),
    A(580.3, 586.6, "analyse", t_trouve=0.6, label="FAILLE TROUVÉE → PROTECTION RENFORCÉE", legende_ia="L'IA, des deux côtés"),
    P(586.6, 595.3, "openai_commission", 1.05, 1.15, (0.5, 0.45), lieu="Représentants d'OpenAI à la Commission européenne",
      sous="Bruxelles, septembre 2023",
      textes=[dict(type="liste", t=586.7, fin=595.2, x=0.06, items=[(586.8, "Les capacités"), (589.4, "Les règles"),
                                                                     (590.6, "Les choix des États\net des entreprises")])]),
    P(595.3, 603.0, "supercalc_jupiter", 1.0, 1.15, (0.5, 0.5), (0.5, 0.4), sombre=0.25,
      textes=[dict(type="titre", t=595.5, fin=602.8, txt="La puissance technologique", taille=80, sur="Une nouvelle mesure")]),
    P(603.0, 610.8, "usa_nuit", 1.15, 1.3, (0.6, 0.45), (0.5, 0.5),
      textes=[dict(type="liste", t=603.1, fin=610.7, x=0.06, items=[(604.4, "Contrôler"), (606.4, "Protéger les\ninfrastructures")])]),
    A(610.8, 625.3, "globe", variante="protection", lon0=10, lat0=10, vrot=3, t_liens=0.0, pas_liens=0.1, t_cadenas=6.0, R=340,
      cx=620,
      textes=[dict(type="titre", t=616.6, fin=625.1, txt="Renforcer\nla sécurité\naussi vite que\nl'IA progresse ?",
                   taille=70, x=1100, y=250, align="gauche", voile=0.0, sur="La véritable question")]),
    A(625.3, 633.6, "video", video="nasa_iss_extrait_1600s.mp4", debut=2, dore=True,
      textes=[dict(type="titre", t=626.6, fin=633.4, txt="La confiance numérique", taille=96, sur="L'enjeu des années à venir")]),
    A(633.6, DUREE_TOTALE, "fin"),
]

# ------------------------------------------------------------------ corrections de transcription (sous-titres seulement)
CORRECTIONS = {
    "Anthropiq ": "Anthropic ",
    "l'internat": "l'Internet",
    "Car l'Internet ne s'arrête": "Car Internet ne s'arrête",
    "méthodes de main": "méthodes demain",
    "incorrecte": "incorrect",
    "Focus Monde": "FOCUS MONDE",
    "OpenAI et Anthropiq": "OpenAI et Anthropic",
}

MOTS_CLES = ["intelligence artificielle", "cryptographie post-quantique", "cryptographie postquantique", "cryptographie",
             "cryptographiques", "OpenAI", "Anthropic", "Internet", "informatique quantique", "ordinateurs quantiques",
             "quantique", "sécurité numérique", "souveraineté", "Kinshasa", "bitcoin", "crypto-monnaies", "africains",
             "confiance numérique", "5 décembre 2026", "premier semestre 2027", "faiblesses", "clé", "FOCUS MONDE",
             "semi-conducteurs", "cybersécurité"]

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
