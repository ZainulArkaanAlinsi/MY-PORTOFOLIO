"""Turn the hero render into responsive AVIF + WebP files and report sizes.

Usage (from the project root):
    tools/.venv/Scripts/python.exe tools/optimize_hero.py <source-image>

Writes public/world/island-<width>.{avif,webp}. Targets from the brief:
mobile ~250-400 KB, desktop ~400-800 KB. Prints a PASS/OVER line per file.
"""

import sys
from pathlib import Path

from PIL import Image

WIDTHS = (640, 960, 1344)
# Soft size targets in KB, per output width.
TARGET_KB = {640: 400, 960: 800, 1344: 800}
OUT = Path(__file__).resolve().parent.parent / "public" / "world"


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2

    src = Path(sys.argv[1])
    img = Image.open(src).convert("RGB")
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"source {src.name}: {img.width}x{img.height}")

    for width in WIDTHS:
        if width > img.width:
            continue
        height = round(img.height * width / img.width)
        resized = img.resize((width, height), Image.LANCZOS)
        for ext, opts in (
            ("avif", {"quality": 55, "speed": 6}),
            ("webp", {"quality": 78, "method": 6}),
        ):
            dest = OUT / f"island-{width}.{ext}"
            resized.save(dest, **opts)
            kb = dest.stat().st_size / 1024
            verdict = "PASS" if kb <= TARGET_KB[width] else "OVER"
            print(f"{dest.name}: {kb:.0f} KB (target {TARGET_KB[width]}) {verdict}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
