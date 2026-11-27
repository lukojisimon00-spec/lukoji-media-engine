#!/usr/bin/env bash
# Atelier 3.1 — télécharge les photos libres du storyboard v10 et vérifie leur empreinte SHA-1 (Wikimedia Commons).
# À lancer depuis un poste ou un environnement qui n'est pas limité par Wikimedia (HTTP 429). Aucune autre source.
set -euo pipefail
cd "$(dirname "$0")"
UA='LUKOJI-MediaEngine/1.0 (documentary production)'
curl -fsSL -A "$UA" -o 'R04_M-Pesa_Kenyan_Kiosk.JPG' 'https://upload.wikimedia.org/wikipedia/commons/b/bc/M-Pesa_Kenyan_Kiosk.JPG'
echo '38e09f6ac5ef7143e24c2b14c9bc1bfb037fa518  R04_M-Pesa_Kenyan_Kiosk.JPG' | sha1sum -c -
sleep 5
curl -fsSL -A "$UA" -o 'R06_Central_Bank_of_Kenya_1743419355.jpg' 'https://upload.wikimedia.org/wikipedia/commons/9/9c/Central_Bank_of_Kenya_%281743419355%29.jpg'
echo '4681f2eae47053f73a4050d1ce90d4f22c49154f  R06_Central_Bank_of_Kenya_1743419355.jpg' | sha1sum -c -
sleep 5
curl -fsSL -A "$UA" -o 'R11_2013_Boulevard_du_30_Juin_Kinshasa_8756682965.jpg' 'https://upload.wikimedia.org/wikipedia/commons/8/81/2013_Boulevard_du_30_Juin_Kinshasa_8756682965.jpg'
echo 'ATTENTION : R11_2013_Boulevard_du_30_Juin_Kinshasa_8756682965.jpg sans empreinte attendue (métadonnées à relire)'
sleep 5
