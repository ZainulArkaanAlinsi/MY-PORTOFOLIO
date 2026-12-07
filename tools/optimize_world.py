"""Turn the Blender scene renders into responsive AVIF + WebP files.

Usage (from the project root):
    tools/.venv/Scripts/python.exe tools/optimize_world.py <dir-with-w_<scene>.png>

Reads w_<scene>.png for every scene, writes public/world/scene-<scene>-<width>.{avif,webp}.
The scenes are rendered by tools/world3d/build.py (Blender 4.2, Cycles).
"""

import sys
from pathlib import Path

from PIL import Image

SCENES = ("morning", "day", "golden", "blue", "night", "cloudy", "rain", "after")
WIDTHS = (640, 960, 1280, 1600)
OUT = Path(__file__).resolve().parent.parent / "public" / "world"


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    src_dir = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for scene in SCENES:
        src = src_dir / f"w_{scene}.png"
        if not src.exists():
            print(f"skip {scene}: {src} missing")
            continue
        img = Image.open(src).convert("RGB")
        for width in WIDTHS:
            if width > img.width:
                continue
            h = round(img.height * width / img.width)
            r = img.resize((width, h), Image.LANCZOS)
            for ext, opts in (("avif", {"quality": 58, "speed": 6}), ("webp", {"quality": 80, "method": 6})):
                dest = OUT / f"scene-{scene}-{width}.{ext}"
                r.save(dest, **opts)
                total += dest.stat().st_size
        print(f"{scene}: ok ({img.width}x{img.height})")
    # Motion frames (phase 1-3 of the wind/wave cycle) for every scene.
    for scene in SCENES:
        for k in (1, 2, 3):
            src = src_dir / f"f_{scene}_{k}.png"
            if not src.exists():
                continue
            img = Image.open(src).convert("RGB")
            for width in (960, 1280):
                h = round(img.height * width / img.width)
                r = img.resize((width, h), Image.LANCZOS)
                for ext, opts in (("avif", {"quality": 52, "speed": 6}), ("webp", {"quality": 74, "method": 6})):
                    dest = OUT / f"frame-{scene}-{k}-{width}.{ext}"
                    r.save(dest, **opts)
                    total += dest.stat().st_size
        print(f"{scene}: frames done")
    print(f"total {total / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
