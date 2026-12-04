# Short n° 2 — « Votre client vous cherche… et trouve votre concurrent »

Pilier 2 : être en ligne. Objectif : faire sentir à l'entrepreneur qu'un client qui ne le trouve pas sur son
téléphone part chez un autre, puis l'amener vers le service vidéo LUKOJI. Aucun chiffre ni statistique.

## Accroche (0 à 3 s)

> « En ce moment, quelqu'un cherche exactement ce que vous vendez. Et il est en train de trouver votre concurrent. »

- **C'est maintenant** : « en ce moment » rend la perte immédiate.
- **Ça le touche** : c'est son client qui part, pas un client en général.
- **Une question qui retient** : on reste pour savoir pourquoi.

## Texte de la voix off (environ 125 mots, 42 à 45 s)

En ce moment, quelqu'un cherche exactement ce que vous vendez. Et il est en train de trouver votre concurrent.
Pourquoi ? Parce que, sur son téléphone, vous n'existez pas.
Avant d'acheter, on tape un nom. On regarde la page, les avis, les photos, une vidéo.
Et s'il ne trouve rien ? Il ne vous appelle pas. Il passe au suivant.
Votre boutique ferme le soir. Votre page, elle, reste ouverte : elle montre votre travail, elle rassure, même
quand vous dormez.
Être en ligne, ce n'est pas être célèbre. C'est être trouvable… et donner envie.
Faites le test : tapez votre nom sur votre téléphone. Qu'est-ce que vos clients voient ?
Si la réponse vous gêne… chez LUKOJI, on crée vos vidéos de A à Z. Écrivez-nous en message privé.

**Pour l'enregistrement** :
- **Débit** : même voix et même rythme que le Short n° 1.
- **Pauses** : une courte pause après « Pourquoi ? », après « Et s'il ne trouve rien ? » et avant « chez LUKOJI ».
- **Ton** : « Il passe au suivant. » se dit sèchement. « Faites le test » se dit comme un défi amical.

## Découpage prévu

| Temps | Voix | Image (motion design, charte LUKOJI) |
|---|---|---|
| 0–4 s | « En ce moment… votre concurrent. » | Fond sombre. Barre de recherche qui se tape. Les résultats défilent : la carte du concurrent s'allume, la vôtre n'apparaît pas. |
| 4–7 s | « Pourquoi ?… vous n'existez pas. » | « VOUS N'EXISTEZ PAS » en glitch. Votre boutique s'efface pixel par pixel. |
| 7–13 s | « On tape un nom… une vidéo. » | Fond clair. Téléphone : un nom tapé, puis 4 cartes cochées une à une : PAGE · AVIS ★★★★★ · PHOTOS · VIDÉO. |
| 13–17 s | « Et s'il ne trouve rien ?… le suivant. » | Écran vide « Aucun résultat ». Le pouce glisse et le client part vers la carte suivante, avec un whoosh. |
| 17–24 s | « Votre boutique ferme… quand vous dormez. » | Rideau de boutique qui descend, lune. À côté, un téléphone allumé : page ouverte, vidéo qui tourne, messages qui arrivent. |
| 24–30 s | « Être en ligne… donner envie. » | « CÉLÈBRE » barré, puis « TROUVABLE » et « DONNER ENVIE » sur fond orange. |
| 30–36 s | « Faites le test… vos clients voient ? » | Barre de recherche : « votre nom » se tape, et un point d'interrogation pulse. |
| 36–44 s | « Si la réponse vous gêne… message privé. » | Logo LUKOJI, « VOS VIDÉOS DE A À Z », bouton « ÉCRIVEZ-NOUS EN PRIVÉ » cliqué, puis « ✓ MESSAGE ENVOYÉ ». |
| fin | — | Carte verticale « INNOVER · CRÉER · IMPACTER ». |

Son : musique rythmée environ 10 dB sous la voix, effets denses (`research/production/shorts/son_shorts.py`).
Logo animé en haut à gauche.

## Accroches de rechange

- « Si je tape votre nom maintenant sur mon téléphone… je trouve quoi ? »
- « Votre boutique est ouverte. Mais pour vos clients, elle n'existe pas. »
- « Vos clients vous cherchent. Ils ne vous trouvent pas. Ils achètent ailleurs. »

## Ce qu'il faut pour le montage

- **La voix off** (WAV).
- **Des vidéos de référence en motion design**, si vous en avez de nouvelles.
- **Des images**, si possible : une vraie boutique, des écrans de pages, des produits clients.

## Montage (04/12/2026)

- **Voix off reçue** : 44,05 s, conforme au texte, posée telle quelle. Calage mot à mot par transcription locale.
- **Vidéo** : 1080 × 1920, 30 i/s, 50,0 s. Le logo animé est en haut à gauche, blanc sur les fonds sombres et noir
  sur les fonds clairs et orange. La vidéo finit sur la carte « INNOVER · CRÉER · IMPACTER ».
- **Références de l'utilisateur, adaptées à la charte** :
  - démo SKUVE : produits qui flottent autour de la barre de recherche, recherche qui se tape, cases qui se cochent ;
  - tutoriel YouTube Ads : mot répété en contour qui s'efface (« PAS. »), arc qui tourne autour de l'épingle.
- **Médias de l'utilisateur** :
  - la publicité Yaped est la vidéo montrée sur « une vidéo ». Elle passe dans la carte, s'agrandit, puis sert de
    couverture vidéo à « votre page » pendant la nuit (`medias/video_yaped.mp4`, ré-encodée en 720p sans le son) ;
  - les photos sont celles des produits du Short n° 1.
- **Son** : musique rythmée environ 10 dB sous la voix, plus douce pendant la nuit, sans batterie pendant « faites le
  test ». 90 effets calés sur l'image. Niveau intégré −18,9 LUFS, crête à −1,2 dBFS.
- **Fichiers** :
  - `research/production/shorts/SHORT_02/anim_short02.js` ;
  - `rendre_images.mjs` ;
  - `build_short02.py` ;
  - `montage_short02.json` ;
  - test : `tests/test_short_02.py`.
