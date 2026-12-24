"""Records Dino's lines with Piper, the speech engine Dino itself uses.

Run it again after editing lib/dino-lines.json, with a Python that has `piper-tts`
and `imageio-ffmpeg` (or ffmpeg on PATH):

    python scripts/dino_voice.py <path to a Piper .onnx voice> [ids of the lines to redo]

The clips on the site use en_US-ljspeech-medium, trained on public-domain recordings,
with the "bright" style from Dino's own voice settings.
"""
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "dino"
PITCH = 1.12  # played back faster for a smaller voice, and spoken slower to match

try:
    import imageio_ffmpeg

    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
    FFMPEG = "ffmpeg"

voice = PiperVoice.load(sys.argv[1])
config = SynthesisConfig(length_scale=0.97 * PITCH, noise_scale=0.7, noise_w_scale=0.85)
lines = json.loads((ROOT / "lib" / "dino-lines.json").read_text(encoding="utf8"))
if sys.argv[2:]:
    lines = [line for line in lines if line["id"] in sys.argv[2:]]
OUT.mkdir(parents=True, exist_ok=True)
rate = int(voice.config.sample_rate * PITCH)

with tempfile.TemporaryDirectory() as tmp:
    for line in lines:
        wav = Path(tmp) / f"{line['id']}.wav"
        with wave.open(str(wav), "wb") as f:
            voice.synthesize_wav(line.get("speak", line["text"]).replace("’", "'"), f, syn_config=config)
        subprocess.run(
            [FFMPEG, "-y", "-loglevel", "error", "-i", str(wav), "-af",
             f"asetrate={rate},aresample=24000,silenceremove=1:0:-50dB,loudnorm=I=-16:TP=-1.5", "-ac", "1", "-ar", "24000",
             "-b:a", "48k", str(OUT / f"{line['id']}.mp3")],
            check=True,
        )
print(len(lines), "clips,", sum(p.stat().st_size for p in OUT.glob("*.mp3")) // 1024, "KB")
