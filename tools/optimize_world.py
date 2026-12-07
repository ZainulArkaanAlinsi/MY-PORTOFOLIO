"""Turn the scene images into responsive AVIF + WebP files and build the motion mask.

Usage (from the project root):
    tools/.venv/Scripts/python.exe tools/optimize_world.py <dir-with-w_<scene>.jpg>

The scenes are photoreal versions (image-to-image) of the Blender renders from
tools/world3d/build.py, so all eight share one camera and composition. Feed it
the Real-ESRGAN x4 upscales (5376x3072) so the large widths stay sharp.

Writes public/world/scene-<scene>-<width>.{avif,webp} and public/world/mask.png
(red = water that ripples, green = foliage that sways) used by SeaMotion.tsx.
"""

import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

SCENES = ("morning", "day", "golden", "blue", "night", "cloudy", "rain", "after")
WIDTHS = (640, 960, 1344, 1920, 2688)
OUT = Path(__file__).resolve().parent.parent / "public" / "world"

# Polygons traced on the 1344x768 day image.
BASE = (1344, 768)
# far shoreline of the sea (left to right), below the hills
SEA = [(0, 222), (430, 222), (585, 212), (660, 232), (760, 240), (900, 246), (1000, 252),
       (1150, 258), (1344, 266), (1344, 768), (0, 768)]
# island, tower, buildings and pier: must stay perfectly still
SOLID = [
    [(186, 478), (214, 458), (262, 442), (272, 372), (332, 340), (432, 352), (428, 66), (466, 40),
     (584, 68), (586, 366), (620, 336), (690, 326), (810, 346), (950, 406), (944, 470), (1000, 490),
     (1050, 480), (1130, 548), (1116, 574), (1170, 622), (1188, 662), (1140, 692), (1060, 706),
     (980, 722), (900, 722), (800, 712), (700, 696), (620, 678), (520, 660), (440, 640),
     (340, 592), (300, 556), (214, 520)],
    [(874, 680), (918, 676), (1036, 768), (978, 768)],
]
# palm crowns: (cx, cy, rx, ry)
PALMS = [(336, 378, 58, 34), (362, 374, 36, 34), (516, 366, 44, 22), (484, 352, 20, 18), (614, 344, 20, 24),
         (458, 470, 48, 38), (512, 466, 46, 40), (586, 488, 50, 42), (680, 528, 46, 30),
         (1000, 530, 52, 44), (1072, 534, 60, 48)]


def build_mask() -> None:
    water = Image.new("L", BASE, 0)
    draw = ImageDraw.Draw(water)
    draw.polygon(SEA, fill=255)
    for poly in SOLID:
        draw.polygon(poly, fill=0)
    water = water.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(4))

    palms = Image.new("L", BASE, 0)
    draw = ImageDraw.Draw(palms)
    for cx, cy, rx, ry in PALMS:
        draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    palms = palms.filter(ImageFilter.GaussianBlur(9))

    zero = Image.new("L", BASE, 0)
    water = ImageChops.subtract(water, palms)
    Image.merge("RGB", (water, palms, zero)).resize((672, 378), Image.LANCZOS).save(OUT / "mask.png", optimize=True)


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    src_dir = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for scene in SCENES:
        src = next((p for p in (src_dir / f"w_{scene}.jpg", src_dir / f"w_{scene}.png") if p.exists()), None)
        if src is None:
            print(f"skip {scene}: missing in {src_dir}")
            continue
        img = Image.open(src).convert("RGB")
        for width in WIDTHS:
            r = img.resize((width, round(width * 9 / 16)), Image.LANCZOS)
            if width <= 1344:  # small sizes lose crispness in the downscale
                r = r.filter(ImageFilter.UnsharpMask(radius=0.8, percent=45, threshold=2))
            for ext, opts in (("avif", {"quality": 66, "speed": 4}), ("webp", {"quality": 84, "method": 6})):
                dest = OUT / f"scene-{scene}-{width}.{ext}"
                r.save(dest, **opts)
                total += dest.stat().st_size
        print(f"{scene}: ok ({img.width}x{img.height})")
    # Close-ups shown after the camera enters a building: i_<id>.png
    for src in sorted(src_dir.glob("i_*.png")):
        img = Image.open(src).convert("RGB")
        for width in (960, 1344, 1920, 2688):
            r = img.resize((width, round(width * 9 / 16)), Image.LANCZOS)
            for ext, opts in (("avif", {"quality": 66, "speed": 4}), ("webp", {"quality": 84, "method": 6})):
                dest = OUT / f"inside-{src.stem[2:]}-{width}.{ext}"
                r.save(dest, **opts)
                total += dest.stat().st_size
        print(f"inside {src.stem[2:]}: ok")
    build_mask()
    print(f"total {total / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
