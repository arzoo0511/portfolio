"""Splits the résumé PDF into three ink plates for the /resume page.

    python scripts/resume_plates.py

Needs: pip install pymupdf pillow numpy. Run it again after replacing the PDF in public/.
Each plate is a transparent mask of one colour in the document (rules, headings, text),
so the page can print the real résumé in whichever inks are on screen.
"""

import sys
from pathlib import Path

import fitz
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / "public" / "Arzoo_Rai_Resume_AI_ML_Engineer.pdf"
OUT = ROOT / "public" / "resume"
WIDTH = 1400

page = fitz.open(PDF)[0]
zoom = WIDTH / page.rect.width
pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
rgb = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width, 3).astype(float)

ink = 255 - rgb.min(axis=2)  # how much of any ink is on the paper
warm = rgb[..., 0] - rgb[..., 2]  # gold is warm, navy is cool, text is neither
strength = np.maximum(ink, 1)
gold = warm / strength > 0.35
navy = warm / strength < -0.25
plates = {"rules": (gold, 170), "heads": (navy, 200), "text": (~gold & ~navy, 175)}

OUT.mkdir(parents=True, exist_ok=True)
for name, (where, full) in plates.items():
    alpha = np.where(where, np.clip(ink / full, 0, 1) * 255, 0).astype(np.uint8)
    img = Image.new("RGBA", (pix.width, pix.height), (0, 0, 0, 0))
    img.putalpha(Image.fromarray(alpha))
    path = OUT / f"{name}.webp"
    img.save(path, lossless=True, quality=100, method=6)
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size // 1024} KB, {(alpha > 20).mean():.2%} inked", file=sys.stderr)
