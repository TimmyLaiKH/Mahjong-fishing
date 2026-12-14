#!/usr/bin/env python3
"""Build the 王牌 corner badge assets/tiles/raw/king-badge.png (1.4.235).

The dragon's whole face (eyes, snout, open mouth, horn bases) is cropped from
our own assets/characters/dragon.png and centred in a round gold medallion, so
no part of the face is cut off by the frame. Rendered at 4x, then downsampled.
Run `python3 scripts/bake_tiles.py` afterwards to rebake the 王牌 faces.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SIZE = 48
SS = 4                        # supersampling factor
HEAD_BOX = (608, 118, 918, 428)  # square around the face, centre ~(763, 273)


def main() -> None:
    big = SIZE * SS
    dragon = Image.open(ROOT / "assets" / "characters" / "dragon.png").convert("RGBA")
    l, t, r, b = HEAD_BOX
    canvas = Image.new("RGBA", (r - l, b - t), (0, 0, 0, 0))
    canvas.alpha_composite(dragon.crop((l, t, min(r, dragon.width), b)))
    ring = int(big * 0.085)
    inner = big - 2 * ring
    head = canvas.resize((inner, inner), Image.LANCZOS)

    badge = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(badge)
    d.ellipse((0, 0, big - 1, big - 1), fill=(248, 196, 92, 255))                   # gold rim
    d.ellipse((ring - SS, ring - SS, big - ring + SS - 1, big - ring + SS - 1), fill=(150, 36, 30, 255))
    d.ellipse((ring, ring, big - ring - 1, big - ring - 1), fill=(38, 28, 22, 255))  # dark field
    mask = Image.new("L", (inner, inner), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, inner - 1, inner - 1), fill=255)
    clipped = Image.new("RGBA", (inner, inner), (0, 0, 0, 0))
    clipped.paste(head, (0, 0), Image.composite(head.getchannel("A"), Image.new("L", head.size, 0), mask))
    badge.alpha_composite(clipped, (ring, ring))
    badge.resize((SIZE, SIZE), Image.LANCZOS).save(ROOT / "assets" / "tiles" / "raw" / "king-badge.png", optimize=True)
    print("wrote assets/tiles/raw/king-badge.png")


if __name__ == "__main__":
    main()
