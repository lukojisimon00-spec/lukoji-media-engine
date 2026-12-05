# Short n° 3 — « Un live, ce n'est pas une émission : c'est une boutique ouverte »

Pilier 3 : bien vendre en direct. Objectif : montrer à l'entrepreneur qu'un live bien préparé vend, puis l'amener
vers le service vidéo LUKOJI. Aucun chiffre ni statistique : ce sont des conseils.

## Accroche (0 à 3 s)

> « Un live, ce n'est pas une émission. C'est une boutique ouverte. »

- **Un renversement** : on croit faire du spectacle, on tient en fait une boutique.
- **Ça le touche** : beaucoup de vendeurs font des lives qui ne vendent rien.
- **On reste** pour savoir comment la faire tourner.

## Texte de la voix off

Un live, ce n'est pas une émission. C'est une boutique ouverte.
Et pourtant, beaucoup de vendeurs lancent un live… et attendent. « Bonjour, bonjour, on attend encore un peu. »
Pendant ce temps, les clients entrent… et ressortent.
Alors, trois règles.
Un : annoncez votre live à l'avance. Une boutique qui ouvre sans prévenir reste vide.
Deux : montrez le produit dès la première minute. En main, de près, en action. Le client veut voir, pas attendre.
Trois : répondez aux clients par leur nom. « Merci Grâce, oui, il existe en noir. » Un client qui se sent vu achète.
Et à la fin, dites clairement comment commander.
Votre live est votre vitrine. Et une vitrine, ça se prépare.
Chez LUKOJI, on crée vos vidéos de A à Z. Écrivez-nous en message privé.

**Pour l'enregistrement** :
- **Débit** : même voix et même rythme que les Shorts n° 1 et n° 2.
- **Pauses** : une courte pause après « Alors, trois règles. », avant chaque numéro et avant « Chez LUKOJI ».
- **Ton** : « Bonjour, bonjour, on attend encore un peu » se dit en imitant gentiment un vendeur qui traîne.
  « Merci Grâce, oui, il existe en noir » se dit chaleureusement, comme en direct.

## Découpage prévu

| Voix | Image (motion design, charte LUKOJI) |
|---|---|
| « Un live… boutique ouverte. » | Fond sombre. Pastille rouge « ● EN DIRECT » qui pulse ; « ÉMISSION » barré, « BOUTIQUE OUVERTE » en orange. |
| « Beaucoup de vendeurs… encore un peu. » | Téléphone en live : écran vide, compteur de spectateurs qui stagne, bulle « on attend encore un peu… ». |
| « Les clients entrent… ressortent. » | Petits avatars qui entrent dans le téléphone puis repartent, avec un whoosh ; porte de boutique qui bat. |
| « Alors, trois règles. » | Gros « 3 RÈGLES » qui claque. |
| « Un : annoncez… reste vide. » | Fond clair. Affiche « LIVE CE SOIR 20 H » qui se pose, calendrier coché. |
| « Deux : montrez le produit… pas attendre. » | Produit de la banque d'images au centre du téléphone, zoom avant, étiquette « EN MAIN · DE PRÈS · EN ACTION ». |
| « Trois : répondez… achète. » | Commentaires qui défilent ; « Grâce : il existe en noir ? » s'allume, réponse en cœur, puis « ✓ COMMANDE ». |
| « Et à la fin… commander. » | Bandeau « COMMANDEZ ICI » qui glisse en bas de l'écran. |
| « Votre live est votre vitrine… se prépare. » | « VITRINE = PRÉPARATION » sur fond orange. |
| « Chez LUKOJI… message privé. » | « VOS VIDÉOS DE A À Z », bouton « ÉCRIVEZ-NOUS EN PRIVÉ » cliqué, puis « ✓ MESSAGE ENVOYÉ ». |
| fin | Carte verticale « INNOVER · CRÉER · IMPACTER ». |

Format 1080 × 1920, logo LUKOJI en haut à gauche dès la première image, musique rythmée environ 10 dB sous la voix,
effets denses (`research/production/shorts/son_shorts.py`), voix off non modifiée.

## Accroches de rechange

- « Votre live ne vend rien ? Ce n'est pas la faute de l'algorithme. »
- « "On attend encore un peu…" Cette phrase fait fuir vos clients. »
- « Un live qui vend, ça se prépare comme une boutique. »

## Ce qu'il faut pour le montage

- **La voix off** (WAV).
- Si possible : une capture ou une courte vidéo d'un de tes lives (ou d'un client), sinon le live est dessiné en
  motion design avec les produits de la banque d'images.

## Montage (05/12/2026)

- **Voix off reçue** : 49,51 s, conforme au texte, posée telle quelle (ni coupe, ni vitesse, ni gain). Calage mot à
  mot par transcription locale.
- **Modèle de motion design choisi** : la vidéo de marque Supahub (référence de l'utilisateur), adaptée au vertical
  et à la charte LUKOJI : typographie cinétique floue → nette, écrans d'application en direct (pastille « EN DIRECT »,
  compteur de spectateurs, chrono, commentaires), pastilles numérotées des 3 règles, compteurs, clics.
- **Scènes** : EN DIRECT / « émission » barrée → vendeur qui attend (sablier, « bonjour, bonjour… ») → clients qui
  entrent et ressortent → « 3 règles » → affiche « live ce soir 20 h » et rappels, boutique vide → produit montré en
  main, de près, en action → commentaires, réponse à Grâce, « Grâce a commandé » → bouton « commandez ici » →
  vitrine orange et récapitulatif ANNONCER · MONTRER · RÉPONDRE · FAIRE COMMANDER → LUKOJI, « écrivez-nous en privé ».
- **Médias** : banque commune `research/production/commun/produits/` (bouteilles d'eau, chips, biscuits). Marques
  réelles visibles (Lay's, McVitie's, Sobisco) : droits à vérifier avant publication.
- **Fichiers** : `research/production/shorts/SHORT_03/anim_short03.js`, `rendre_images.mjs`, `build_short03.py`,
  `montage_short03.json`.
