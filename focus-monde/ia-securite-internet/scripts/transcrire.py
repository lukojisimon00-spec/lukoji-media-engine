"""Transcription de la voix off (faster-whisper) avec horodatage mot à mot."""
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
model = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "medium", device="cpu", compute_type="int8", cpu_threads=4)
pcm = subprocess.run(["ffmpeg","-v","error","-i",src,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True,check=True).stdout
audio = np.frombuffer(pcm, np.float32)
segs, info = model.transcribe(audio, language="fr", word_timestamps=True, beam_size=5, vad_filter=False)
res = {"duree": info.duration, "segments": []}
for s in segs:
    res["segments"].append({"debut": s.start, "fin": s.end, "texte": s.text.strip(),
        "mots": [{"m": w.word, "d": w.start, "f": w.end} for w in s.words]})
    print(f"[{s.start:7.2f}-{s.end:7.2f}] {s.text.strip()}", flush=True)
json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
