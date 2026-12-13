#!/usr/bin/env python3
"""Rebuild every runtime tile image from our own original artwork.

Since 1.4.220 all tile faces are original: tools/render-tiles.html draws
them with canvas paths (export 240x320 faces to assets/tiles/raw/original/),
and scripts/bake_tiles.py downsamples them to 120x160, adds the approved
green/grey edge bands from restyle_tiles.py (no baked shadow), and writes
the 120×181 RGBA runtime PNGs plus the 王牌 and 百搭 variants.
The sea (tools/render-sea.html) and menu backdrops (tools/render-menu-bg.html)
are rendered separately.
"""
from bake_tiles import main

if __name__ == "__main__":
    main()
