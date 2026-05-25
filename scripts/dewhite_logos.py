#!/usr/bin/env python3
"""Strip near-white / flat header background from PNG brand assets (alpha)."""

from __future__ import annotations

from pathlib import Path

from PIL import Image


def dewhite_image(
    im: Image.Image,
    sat_max: int = 34,
    lum_min: int = 228,
) -> Image.Image:
    """Remove flat light backgrounds and soft halos (common dark-mode 'box' artifacts)."""
    im = im.convert("RGBA")
    pixels = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            mx = max(r, g, b)
            mn = min(r, g, b)
            sat = mx - mn
            lum = (r + g + b) // 3
            near_white = sat <= sat_max and lum >= lum_min
            # Extreme near-whites only (avoids eating light brand colors)
            halo = lum >= 248 and sat <= 14
            if near_white or halo:
                pixels[x, y] = (r, g, b, 0)
    return im


def process_file(path: Path) -> None:
    im = Image.open(path)
    out = dewhite_image(im)
    out.save(path, format="PNG", optimize=True)
    print("ok", path)


def png_to_ico(png_path: Path, ico_path: Path, sizes: list[tuple[int, int]]) -> None:
    im = Image.open(png_path).convert("RGBA")
    im.save(ico_path, format="ICO", sizes=sizes)
    print("ok", ico_path)


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    brand = root / "public" / "brand"
    for name in ("elearning-logo.png", "elearning-icon.png"):
        p = brand / name
        if p.exists():
            process_file(p)
    icon_app = root / "src" / "app" / "icon.png"
    if icon_app.exists():
        process_file(icon_app)
    icon_src = brand / "elearning-icon.png"
    if icon_src.exists():
        png_to_ico(icon_src, root / "src" / "app" / "favicon.ico", [(16, 16), (32, 32), (48, 48)])


if __name__ == "__main__":
    main()
