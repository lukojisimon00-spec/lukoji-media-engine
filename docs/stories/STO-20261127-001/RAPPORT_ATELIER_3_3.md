# Rapport — Atelier 3.3 : voix off et médias reçus

`STO-20261127-001` · 03/12/2026 · statut du projet : **`ready_for_phase3`** (inchangé)

Aucune modification du script v21, du storyboard v10 ni du verrou (empreintes contrôlées). Aucun montage ni aucune publication.

## Voix off

**Vérification**
- La transcription est faite en local avec Whisper (gratuit, hors ligne), puis alignée mot à mot sur le script verrouillé.
- Les **10 séquences sont complètes et dans l'ordre** : 90 % des mots sont alignés automatiquement. Le reste correspond à des chiffres et noms propres, que la transcription écrit autrement (« 2006 », « Tikka »).
- Le seul doute portait sur « cent quatre-vingt-quatorze mille ». La transcription rapide avait lu « 114 000 ». J'ai réécouté le passage avec un modèle plus précis, qui confirme **194 000** : l'audio est juste.

**Débit trop rapide**
- **Durée totale : 320,7 s**, soit **184 mots/min** au lieu des 150 prévus.
- Chaque séquence est **14 à 30 % plus courte** que prévu (`research/production/3_3/voix_off/calage.md`).
- Conséquence : le film passerait d'environ 6 min 46 s à environ 5 min 30 s, et chaque plan serait raccourci d'environ 20 %. SEQ-08, la séquence la plus dense en chiffres, deviendrait encore plus rapide à lire.

**Fichiers produits**
- `VO_SEQ-01.flac` … `VO_SEQ-10.flac` : découpe sans perte au milieu des pauses ; mis bout à bout, ils redonnent l'audio complet.
- `calage.json` et `calage.md` : début et fin de **chaque plan** dans l'audio, à utiliser au montage.

**Décision attendue : le débit**

| Option | Ce qu'il faut faire | Effet |
|---|---|---|
| **A. Régénérer plus lentement (recommandé)** | Dans le générateur, vitesse ≈ 0,8 (ou « lent »), même voix, même texte | Revient vers 150 mots/min, environ 6 min 30 ; le storyboard s'applique tel quel |
| B. Garder cette voix | Rien | Film d'environ 5 min 30, plans raccourcis au montage, SEQ-08 plus difficile à suivre |
| C. Ralentir ce fichier | Je l'étire de 15 % (ffmpeg) | Rapide, mais la voix peut sonner légèrement artificielle |

## Images et vidéos reçues

Le détail est dans `research/production/3_3/registre_medias_recus.md`. Règle appliquée : **pas de licence vérifiable, pas d'utilisation**.

- **Acceptées (3)**
  - **Vos deux vidéos de Kinshasa** : elles vont au dernier plan, SC-50, et remplacent la photo R11. Elles sont copiées en `medias/SC-50_kinshasa_A.mp4` et `_B.mp4`.
  - La voix off.
- **En attente du lien d'origine (3)**
  - le kiosque « PAY HERE », les boutiques M-PESA et l'enseigne de la Banque centrale en 1920×1080 ;
  - elles sont de bonne qualité, mais je dois lire leur licence sur leur page d'origine. Si c'est une licence libre, elles remplacent R04 et R06.
- **Refusées (9)**, pour les raisons suivantes :
  - **source inconnue** : vidéos de Pinterest ou des réseaux sociaux ;
  - **contenus protégés ou publicitaires** : photo d'agence de presse, capture Street View, publicité « Voxlumedia », aperçu de banque d'images avec filigrane ;
  - **hors sujet** : smartphones modernes au lieu d'un téléphone à clavier, dollars et zlotys, textes en anglais, poignée de main.
- **Non nécessaires (2)** : les deux photos de Kinshasa, remplacées par vos vidéos.

## Ce qui manque encore

1. **Photos** : à défaut de lien pour les photos en attente, on reste sur les photos Commons à licence vérifiée (R04 et R06 ; liens dans `IMAGES_A_TELECHARGER.md`).
2. **SC-03** : à filmer vous-même, 4 s en paysage. Gros plan d'un **téléphone à clavier** (n'importe quel modèle basique) sur une table en bois, qui reçoit un SMS ; écran net, aucune marque visible.
3. **SC-18** : à filmer vous-même, 5 s en paysage. **Des mains posent des billets** sur un comptoir en bois, à côté du téléphone à clavier ; billets un peu flous, aucun visage.
