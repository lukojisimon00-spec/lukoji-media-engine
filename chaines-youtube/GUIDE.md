# GUIDE — fabriquer une vidéo YouTube complète (LES PRÉSIDENTS · FOCUS MONDE · LES VEDETTES MAINTENANT)

Ce guide est la méthode à suivre **à la lettre** dans une nouvelle discussion Claude Code.
L'utilisateur donne une voix off (et son texte). Toi, tu fais tout le reste :
- chercher et télécharger des vidéos libres ;
- faire le montage, les textes animés et les cartes animées ;
- mixer la musique ;
- vérifier ;
- livrer la vidéo, le titre, la description, les tags, les crédits et la miniature.

---

## 0. Règles de l'utilisateur (à respecter toujours)

1. **Langue.** Réponds en **français simple**. L'utilisateur ne comprend pas l'anglais.
2. **Licences.** Prends seulement des médias sous licence libre : **domaine public, CC0, CC BY, CC BY-SA**.
   - Jamais NC (pas d'usage commercial) ni ND (pas de modification).
   - Jamais de vidéo YouTube. Pas de Pexels ni de Pixabay, sauf si l'utilisateur le demande.
   - Vérifie la licence avant chaque téléchargement. Les scripts le font et refusent seuls les mauvaises licences.
   - Ne prends pas le Flickr d'une présidence quand il est en NC-ND (exemple : la présidence du Rwanda).
3. **Images générées.** Aucune image générée par IA d'une vraie personne (président, star…), même pour la miniature.
   Ne présente jamais une reconstitution comme une vraie archive.
4. **Identité.** Ne mets le nom d'une personne à l'écran (modèle `nom`) que si tu as **vérifié** que c'est bien elle sur ce plan : regarde l'image.
   En cas de doute, ne mets pas de nom.
5. **Sujets sensibles** (guerre, accusations, procès…) :
   - seulement de vraies images de reportage ;
   - aucun texte à l'écran qui accuse plus que la voix off ;
   - pas d'images choquantes (corps, crânes, mémoriaux de génocide…).
6. **Vérifier avant de conclure.** Ne dis jamais qu'une étape est terminée si elle n'a pas été rendue **et** regardée.
   Regarde toujours les planches et les images clés avec l'outil Read.
7. **Secrets.** Ne demande jamais à l'utilisateur de coller un mot de passe ou une clé dans la discussion.
   Ne publie rien de privé.
8. **Crédits payants.** Les générations payantes (ElevenLabs, etc.) coûtent des crédits : fais d'abord une estimation et demande l'accord.
9. **Git.** Fais un commit ou un push seulement si l'utilisateur le demande. Jamais de pull request.
   Les médias et les rendus ne vont **jamais** dans Git : ils sont trop lourds, et `.gitignore` les exclut déjà.

---

## 1. Préparer la machine (une fois par discussion)

```bash
cd chaines-youtube                     # ce dossier (dans le dépôt lukoji-media-engine)
which ffmpeg ffprobe convert montage node     # tous nécessaires
python3 -c "import faster_whisper, PIL, numpy" || pip install faster-whisper pillow numpy
node -e "require('playwright')" && echo playwright-ok          # Chromium est déjà installé dans les sessions cloud
```

Réseau :
- `commons.wikimedia.org` et `upload.wikimedia.org` doivent être joignables.
- `thumb.wikimedia.org` est souvent bloqué. Les scripts ne l'utilisent pas.

---

## 2. Créer le projet

```bash
P=projets/AAAA-MM-JJ_sujet            # ex. projets/2026-12-20_bongo-gabon (jamais dans Git, sauf plan.py)
mkdir -p $P/assets/voix
cp /chemin/de/la/voix.wav $P/assets/voix/voix_off.wav        # ou voix_off.mp3
cp projets/exemple-kagame/plan.py $P/plan.py                 # modèle complet à réécrire
python3 outils/transcrire.py $P        # → scenes/transcription.txt (temps de chaque phrase) + durée exacte
```

Dans `plan.py`, renseigne d'abord :
- `CHAINE` : `les-presidents`, `focus-monde`, `vedettes-maintenant` ou `le-vedettes` ;
- `TITRE` ;
- `SLUG` ;
- `FIN` : la durée affichée par `transcrire.py`.

Ensuite, **propose à l'utilisateur un plan court**, avec :
- les parties (avec leurs temps) ;
- les cartes prévues ;
- les textes animés prévus ;
- le type d'images cherchées.

Attends son accord avant les gros téléchargements.

---

## 3. Chercher et télécharger les médias (objectif : au moins 80 % de vidéos)

```bash
python3 outils/chercher.py "Kigali aerial" video 40       # liste OK/REFUS + durée + titre (ne télécharge rien)
python3 outils/chercher.py "Paul Kagame" photo 40
# copier les titres « OK » choisis dans des fichiers .tsv :   v01<TAB>Titre exact.webm
python3 outils/videos_libres.py $P $P/scenes/videos.tsv  # → assets/videos/src/v01.webm + assets/licences_videos.csv
python3 outils/photos_libres.py $P $P/scenes/photos.tsv  # → assets/photos/k01.jpg + assets/licences.csv
python3 outils/drapeaux.py $P rwanda "Flag of Rwanda.svg" rdc "Flag of the Democratic Republic of the Congo.svg"
python3 outils/segments.py $P          # découpe chaque vidéo en plans (lent : à lancer en arrière-plan)
```

**Conseils pour trouver des vidéos**
- Cherche en anglais et en français. Bonnes sources sur Commons :
  - VOA (domaine public) ;
  - Maison-Blanche, Département d'État, armée américaine ;
  - Kremlin.ru (CC BY 4.0) ;
  - Forum économique mondial (CC BY) ;
  - vues de drone de villes ;
  - reportages de l'ONU sous CC BY.
- **Regarde chaque vidéo** : extrais quelques images (`ffmpeg -ss T -frames:v 1`) et note dans un fichier `scenes/videos.tsv` commenté ce qu'elle montre, à quels moments, et ce qu'il faut éviter :
  - logos ;
  - bandeaux de noms ;
  - sous-titres ;
  - cartons de titre ;
  - images choquantes.
- Les vidéos VOA ont un logo en bas à gauche et des bandeaux. Recadre-les avec `CROP` = `VOA`.
- Une vidéo verticale ou avec trop de texte ne sert à rien : ne la mets dans aucune partie.
- **Pour LES VEDETTES MAINTENANT**, les photos libres de stars sont rares. Donc :
  - prends ce qui existe sur Commons : concerts, tapis rouges, festivals, photos de presse sous CC BY / CC BY-SA ;
  - pour les époques sans image, montre les **lieux** : ville natale, salles, studios, villes du succès ;
  - n'invente jamais une photo.

---

## 4. Écrire `plan.py` (le cœur du montage)

Copie le modèle de `projets/exemple-kagame/plan.py` : c'est une vraie vidéo de 10 min, complète.

**`CROP`** — recadrage par source : `{"v24": VOA, "v07": (.15, .1, .7, .62)}`.
- Les nombres sont `(x, y, largeur, hauteur)`, en fractions de l'image.
- Sers-t'en pour enlever logos, bandeaux et sous-titres.

**`EXCL`** — passages interdits par source, en secondes : `{"v04": [(0, 240)], "v31": [(480, 500)]}`.
- Pour les cartons de titre, les génériques, les écrans d'attente, les bandeaux de noms et les images choquantes.

**`PARTIES`** — `(début, fin, "nom", réserve)`, sur les temps de la voix off :
- **Réserve** : une liste d'ids, vidéos (« v12 ») et photos (« g01 ») mélangées. Mets **beaucoup plus de vidéos que de photos**.
  Le monteur pioche dans la réserve, découpe des plans de 1 à 2 s calés sur les mots, et n'utilise jamais deux fois le même passage.
- **Plan imposé** : `V("v05.webm", 40.0, crop)` pour un passage précis, par exemple la personne qui parle au moment où on dit son nom, ou `F("k03", fx, fy, zoom)`.
- **Carte** : `[C("c1_pays")]` sur exactement le même intervalle que la carte dans `CARTES`.
- **Une partie = un sujet de la voix.** Les images doivent correspondre à ce qui est dit : bon pays, bonne ville, bonne personne.

**`GLISSE`** — `{69.3: "slideup", 150.4: "slideleft"}` : glissement au début des grandes parties.

**`MOTION`** — les textes animés, calés sur les mots (temps lus dans `scenes/transcription.json`). Les modèles :

| Modèle | Paramètres | Usage |
|---|---|---|
| `nom` | `l1` NOM, `l2` fonction, `drapeau="rwanda"` | Nom en bas avec drapeau rond, **seulement si la personne est à l'écran** |
| `titre` | `l1`, `l2`, `src`, `taille`, `compte=dict(de, a, dec, pre, suf)` | Grand titre ou chiffre qui compte (« 9,4 % ») |
| `chapitre` | `n`, `titre="Ligne 1\|Ligne 2"`, `etiquette` | Début de partie : DÉFI N° / PARTIE / CHAPITRE, selon la chaîne |
| `lieu` | `l1`, `l2` | Nom du lieu, en haut à gauche |
| `liste` | `titre`, `items=[dict(t=temps, txt=...)]` | Liste qui se remplit quand la voix cite chaque élément |
| `choix` | `question`, `items=[dict(t, fin, txt)]` | Question finale à 4 choix |
| `etiquette` | `l1` | Petite étiquette : EXCLU, ESTIMATION, ARCHIVES… |
| `fin` | rien (nom et slogan de la chaîne) | Carton de fin (4 à 5 dernières secondes) |
| `vs` | `photo_g`, `photo_d` (id de photo), `l_g`, `l_d`, `question` | **le-vedettes** : écran partagé « A VS B » (vraies photos) |
| `fiche` | `photo`, `titre`, `lignes=[[clé, valeur], …]` | **le-vedettes** : fiche d'identité (seulement ce que dit la voix) |
| `verdict` | `l_g`, `l_d`, `gagnant='g'/'d'/'='`, `titre`, `l2` | **le-vedettes** : verdict d'un duel, sans chiffre inventé |
| `disque` | `l1` titre, `l2` artiste, `position='g'/'d'` | **le-vedettes** : titre de morceau ou d'album (sans pochette) |

- `ILLUSTRATION_AUTO = True` dans plan.py : l'étiquette « IMAGES D'ILLUSTRATION » se pose toute seule sur chaque plan vidéo
  (à utiliser quand aucune vidéo ne montre le sujet). `CADRAGE = {"id": (fx, fy)}` : centre du cadrage d'une photo.
- Les textes animés sont rendus en `.webm` VP9 transparent (léger) ; monter.py les pose par lots de 45.
- Pas plus de 7 mots par texte.
- Deux textes ne se chevauchent jamais, sauf l'étiquette.
- Écris les chiffres à la française : « 9,4 % », « 213 milliards $ ».

**`CARTES`** — `{"c1_pays": (début, fin, dict(...))}`. Les réglages :
- `camera=[dict(t, lon, lat, k)]` : la caméra va d'une clé à l'autre. `k` est le zoom : 7 = monde, 12 = Afrique, 95 = un pays moyen, 250 = un petit pays.
- `pays=[dict(id="RWA", t, d, col, alpha, clignote)]` : les pays qui s'allument. Les codes sont ADM0_A3 : RWA, COD, FRA, USA, SEN, GAB, CIV, CMR…
- `villes=[dict(nom, lon, lat, t, capitale, dx, dy, align, etoile)]`.
- `trajets=[dict(pts=arc(A, B, .2), t, d, label, ep)]` : routes, voyages, liaisons.
- `etiquettes=[dict(txt, lon, lat, t, taille="600 80px", ls)]` ; `titre` et `sous` pour le titre de la carte.
- `provinces=[dict(nom, t)]` : seulement celles qui sont présentes dans `moteur/donnees/monde.js`. Pour en ajouter, voir `outils/donnees_cartes.py`.
- `donnees="afrique"` donne un tracé de l'Afrique plus détaillé. Par défaut, c'est `"monde"`.
- `globe=dict(fin=1.6, lon0=60, lat0=20)` : ouverture avec un globe qui tourne (style FOCUS MONDE).

Les cartes ne montrent que des lieux réels et nommés par la voix. Jamais de zones de combat inventées.

**`MUSIQUE`** (facultatif) : `[("fichier", secondes), ...]` pris dans `musique/` (Kevin MacLeod, CC BY).
- Par défaut, c'est la musique de la chaîne.
- Le total doit couvrir la durée de la vidéo.

---

## 5. Fabriquer, regarder, corriger (boucle obligatoire)

```bash
python3 outils/apercu.py $P              # textes + cartes du projet → renders/apercu.jpg : À REGARDER
python3 outils/monter.py $P --planche    # → renders/planche_1..N.jpg (une image par plan) : À REGARDER EN ENTIER
```

**Sur les planches, vérifie :**
- bonne personne, bon pays, bonne ville ;
- aucun logo, aucun bandeau de nom, aucun sous-titre ;
- aucun écran noir, aucun carton de titre ;
- aucune image choquante ;
- **aucune photo répétée** ;
- « MANQUE » absent du résultat de la commande ;
- au moins 80 % de vidéos (la commande affiche le pourcentage).

Corrige `CROP`, `EXCL` et les réserves, puis recommence jusqu'à ce que tout soit propre.

Sur l'aperçu, vérifie que les textes sont lisibles, que rien n'est coupé et que chaque nom de ville est à la bonne place.

```bash
python3 outils/monter.py $P              # rendu complet (long : en arrière-plan) → renders/film_muet.mp4
python3 outils/assembler.py $P           # voix + musique → exports/SLUG_1080p.mp4 et SLUG_720p_visionnage.mp4
python3 outils/verifier.py $P            # durée, noirs, LUFS, % vidéos + renders/images_cles.jpg : À REGARDER
```

**Avant de livrer, tout doit être bon :**
- durée = `FIN` ;
- 0 écran noir ;
- son entre -14 et -15 LUFS ;
- chaque texte au bon moment, sur la bonne image (par exemple, le nom d'une personne pendant qu'on la voit).

S'il faut corriger un plan : modifie `plan.py`, puis relance `monter.py` (les plans déjà faits sont gardés) et `assembler.py`.

---

## 6. Livrer

1. **`documentation/youtube_publication.md`** :
   - 3 titres (un recommandé) ;
   - la description, avec un accroche, le résumé, la question aux abonnés, les chapitres `0:00 …` (les temps des grandes parties), le slogan, 3 hashtags et la balise `{{CREDITS}}` à la fin ;
   - les tags, séparés par des virgules ;
   - 4 textes de miniature.

   Puis lance :
   ```bash
   python3 outils/credits.py $P     # remplace {{CREDITS}}, écrit documentation/credits_youtube.md, compte les caractères (< 5000)
   ```
2. **Miniature avec une vraie photo :**
   ```bash
   python3 outils/miniature.py $P k06 g07 "TOI,|PRÉSIDENT|DU RWANDA ?" --drapeau=rwanda
   ```
   Regarde-la en grand **et** réduite (`renders/miniature_petite_*.jpg`). Fais-en 2 versions avec 2 fonds différents.
3. Envoie à l'utilisateur (SendUserFile) :
   - la **vidéo 720p** ;
   - `youtube_publication.md` ;
   - les miniatures.

   Le 1080p reste dans `exports/` : c'est celui à mettre sur YouTube.
4. Fais un résumé en français simple :
   - ce qui est dans la vidéo ;
   - les vérifications faites, avec les vrais chiffres ;
   - ce qui reste incertain.

---

## 7. Les 3 styles (déjà programmés : ne pas les mélanger)

| Chaîne | Textes animés (`moteur/themes/`) | Cartes (`moteur/cartes.html`) | Fin |
|---|---|---|---|
| `les-presidents` | Or et noir, Oswald. Lettres qui glissent avec un flou, filets dorés, « DÉFI N° » | Fond sombre, pays en or, villes qui pulsent | LES PRÉSIDENTS — *Derrière chaque pouvoir, une histoire.* |
| `focus-monde` | Info / données : blanc, bleu électrique, rouge, Bebas Neue. Bandeaux qui glissent, crochets autour des chiffres, « PARTIE » | Bleu nuit, frontières cyan lumineuses, globe qui tourne à l'ouverture, villes en losange | FOCUS MONDE — *Derrière chaque grande fortune, une histoire.* |
| `le-vedettes` | Même style que vedettes-maintenant + modèles duel (`vs`, `fiche`, `verdict`, `disque`), « DUEL N° » | Comme vedettes-maintenant | LE VEDETTES — *Les stars, leur histoire, maintenant.* |
| `vedettes-maintenant` | Showbiz : rose/magenta et blanc, Anton. Éclairs blancs, paillettes, cartes polaroïd, rebonds, « CHAPITRE » | Carte claire rose et blanc, trajets roses avec une étoile en tête, villes en étoiles | LES VEDETTES MAINTENANT — *Les stars, leur histoire, maintenant.* |

Pour voir un style : `python3 outils/apercu.py projets/demo-focus-monde`.

Pour changer un slogan ou une musique par défaut : `outils/kit.py` (`CHAINES`).

---

## 8. Leçons des vidéos précédentes

Ce sont des erreurs déjà faites : ne pas les refaire.
- **Bandeaux et cartons dans les vidéos sources :**
  - les vidéos d'interview (CDC, ITU…) ont des bandeaux de noms : recadre-les ou exclus-les ;
  - le « TEXT POTUS » de la Maison-Blanche et les écrans « We will begin shortly » se cachent avec `CROP` et `EXCL`.
- **Mauvaise personne sous un texte :**
  - un titre sur la personne (« TON MANDAT COMMENCE ») est tombé sur **une autre personne** (Trump au lieu de Kagame) ;
  - pour les textes importants, impose le plan avec `V()` ou `F()` et vérifie l'image clé.
- **Mauvais lieu :** des images d'un autre pays sont arrivées dans une partie qui parle d'un pays précis (Bukavu dans « Quel Rwanda ? »). Une réserve ne doit contenir que des sources qui correspondent.
- **Photos répétées :** le monteur les refuse maintenant. S'il affiche « MANQUE », ajoute des vidéos à la réserve plutôt que des photos.
- **Texte doré invisible :** il ne faut pas mettre `background-clip:text` sur un parent dont les lettres bougent. C'est déjà corrigé dans le thème.
- **Durée d'un texte de lieu :** un texte de lieu (« CONSEIL DE SÉCURITÉ ») ne doit rester que pendant le plan qui montre ce lieu.
- **Script `segments.py` :** ne le lance pas deux fois en même temps. Il est incrémental : relance-le seulement quand le premier est fini.
