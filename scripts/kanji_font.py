"""Cuts Zen Kaku Gothic New (900) down to the few Japanese characters the site prints.

    pip install fonttools brotli
    npm pack @fontsource/zen-kaku-gothic-new   (then unpack it)
    python scripts/kanji_font.py <unpacked package folder>

Add a character to KANJI here and run this again before using it on a page.
"""

import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

KANJI = "技術経歴声作品論文活動読物連絡採択掲載迷子判断可否"
OUT = Path(__file__).parent.parent / "public" / "fonts" / "zen-kaku-kanji.woff2"

package = Path(sys.argv[1])
css = (package / "900.css").read_text(encoding="utf8")
tmp = OUT.parent / ".cut"
tmp.mkdir(parents=True, exist_ok=True)
parts, left = [], set(KANJI)
for face in css.split("@font-face")[1:]:
    ranges = re.search(r"unicode-range:\s*([^;]+);", face)
    file = re.search(r"url\(\./files/([^)]+\.woff2)\)", face)
    if not ranges or not file:
        continue
    has = set()
    for r in ranges[1].replace("U+", "").split(","):
        a, _, b = r.strip().partition("-")
        has |= {c for c in left if int(a, 16) <= ord(c) <= int(b or a, 16)}
    if not has:
        continue
    left -= has
    font = TTFont(package / "files" / file[1])
    font.flavor = None
    cut = subset.Subsetter(subset.Options(layout_features=[], hinting=False, notdef_outline=True))
    cut.populate(text="".join(has))
    cut.subset(font)
    parts.append(tmp / f"{len(parts)}.ttf")
    font.save(parts[-1])
if left:
    sys.exit(f"Not in the font: {''.join(left)}")
font = Merger().merge([str(p) for p in parts])
font.flavor = "woff2"
font.save(OUT)
for p in parts:
    p.unlink()
tmp.rmdir()
print(OUT.name, OUT.stat().st_size, "bytes,", len(KANJI), "characters")
