#!/usr/bin/env python3
"""Bake the original 1.4.220 tile faces into runtime PNGs.

Input: assets/tiles/raw/original/<id>.png — 240x320 faces exported from
tools/render-tiles.html (scale 2; ids m1-9, p1-9, s1-9, E S W N C F B,
H1-H8, Back, Blank). Output:
  assets/tiles/faces/<id>.png       43 runtime tiles, 120x181 RGBA
  assets/tiles/faces/king/<id>.png  42 王牌 variants (+ raw/king-badge.png)
  assets/tiles/wildcard.png         百搭: Blank face + assets/characters/sparrow.png
The green/grey edge bands come from the approved restyle_tiles.py.
"""
from pathlib import Path

from PIL import Image

from restyle_tiles import restyle, restyle_back

ROOT = Path(__file__).resolve().parent.parent
TILES = ROOT / "assets" / "tiles"
SRC = TILES / "raw" / "original"
FACES = TILES / "faces"
SIZE = (120, 160)
BADGE_AT = (70, 3)
SPARROW_BOX = (12, 44, 96, 92)  # x, y, w, h on the 120x181 tile


def face(tile_id: str) -> Image.Image:
    im = Image.open(SRC / f"{tile_id}.png").convert("RGBA")
    return im.resize(SIZE, Image.LANCZOS)


def main() -> None:
    (FACES / "king").mkdir(parents=True, exist_ok=True)
    badge = Image.open(TILES / "raw" / "king-badge.png").convert("RGBA")
    ids = sorted(p.stem for p in SRC.glob("*.png") if p.stem != "Blank")
    for tile_id in ids:
        baked = restyle_back(face(tile_id)) if tile_id == "Back" else restyle(face(tile_id))
        baked.save(FACES / f"{tile_id}.png", optimize=True)
        if tile_id != "Back":
            king = baked.copy()
            king.alpha_composite(badge, BADGE_AT)
            king.save(FACES / "king" / f"{tile_id}.png", optimize=True)
    wild = restyle(face("Blank"))
    x, y, w, h = SPARROW_BOX
    sparrow = Image.open(ROOT / "assets" / "characters" / "sparrow.png").convert("RGBA")
    wild.alpha_composite(sparrow.resize((w, h), Image.LANCZOS), (x, y))
    wild.save(TILES / "wildcard.png", optimize=True)
    print(f"baked {len(ids)} tiles, {len(ids) - 1} king variants and wildcard.png")


if __name__ == "__main__":
    main()
