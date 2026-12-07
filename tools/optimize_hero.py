"""Turn the hero render into responsive AVIF + WebP files and report sizes.

Usage (from the project root):
    tools/.venv/Scripts/python.exe tools/optimize_hero.py <source-image>

Writes public/world/island-<width>.{avif,webp}. Targets from the brief:
mobile ~250-400 KB, desktop ~400-800 KB. Prints a PASS/OVER line per file.
"""

import sys
from pathlib import Path

from PIL import Image, ImageFilter

WIDTHS = (640, 960, 1344, 1920, 2688)
# Soft size targets in KB, per output width.
TARGET_KB = {640: 400, 960: 800, 1344: 800, 1920: 800, 2688: 800}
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
        height = round(img.height * width / img.width)
        resized = img.resize((width, height), Image.LANCZOS)
        if width > img.width:
            # No new detail is invented. Lanczos + a light unsharp mask keeps
            # edges crisp when the source is shown larger than its pixels.
            resized = resized.filter(ImageFilter.UnsharpMask(radius=1.6, percent=65, threshold=2))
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
