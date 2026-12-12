"""Transcription mot à mot de la voix off (faster-whisper « small », local, gratuit).
Usage : python3 transcrire.py PROJET   (lit assets/voix/voix_off.wav ou .mp3)
Écrit scenes/transcription.json (mots horodatés) et scenes/transcription.txt (lisible)."""
import json, subprocess
import numpy as np
from faster_whisper import WhisperModel
from kit import dossier

P, _ = dossier()
src = next((P / "assets/voix" / f for f in ("voix_off.wav", "voix_off.mp3", "voix_off.m4a") if (P / "assets/voix" / f).exists()), None)
if src is None: raise SystemExit("Mettre la voix off dans assets/voix/voix_off.wav")
m = WhisperModel("small", device="cpu", compute_type="int8")
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                     capture_output=True, check=True).stdout
segs, info = m.transcribe(np.frombuffer(pcm, np.float32), language="fr", word_timestamps=True, beam_size=5)
out, txt = [], []
for s in segs:
    out.append({"s": s.start, "e": s.end, "text": s.text, "words": [{"w": w.word, "s": w.start, "e": w.end} for w in s.words]})
    txt.append(f"{s.start:7.2f}  {s.text.strip()}"); print(txt[-1], flush=True)
json.dump(out, open(P / "scenes/transcription.json", "w"), ensure_ascii=False, indent=0)
(P / "scenes/transcription.txt").write_text("\n".join(txt) + "\n")
d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
                         capture_output=True, text=True).stdout)
print(f"DURÉE VOIX OFF : {d:.2f} s  (à mettre dans plan.py : FIN = {d:.2f})")
