"""Makes the 2400 px photos that the product page and its full-screen viewer use on big or sharp screens.

They go in assets/img/products/large/ with the same names as the 1200 px photos. Hoodies and tracksuits come
from the mockups in ../Hoodie and ../Sets/Tracksuits, pants and shirt + pants sets from the "Smaller Prints" folders
(the store's original files still have the old, bigger prints), the rest from the store's original files. Size charts have
none. Photos that exist are skipped: delete one to make it again. Needs ffmpeg.

Run after adding a product:   python tools/make_large.py
"""
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor

from build_catalog import HOODIES, ROOT, hoodie_photo, hoodie_prints
from build_seo import catalog
from fetch_images import CDN, get

STORE = os.path.dirname(ROOT)
LARGE = "assets/img/products/large"


# view number of each color in ../Pants/Pants - Smaller Prints/Pants 6
VIEW6 = {"white": 1, "forest-green": 3, "black": 5, "navy": 7, "slate-blue": 9, "burgundy": 11}


def smaller_print(name):
    """The mockup with the smaller print, for photos that show pants; None for all others."""
    m = re.fullmatch(r"bravik-pants-(\d)-view-(\d+)\.png", name)
    if m:
        return os.path.join(STORE, "Pants", "Pants - Smaller Prints", f"Pants {m[1]}", f"{m[2]}.png")
    m = re.fullmatch(r"bravik-pants-06-updated-(.+)-front\.png", name)
    if m:
        return os.path.join(STORE, "Pants", "Pants - Smaller Prints", "Pants 6", f"{VIEW6[m[1]]}.png")
    if name.startswith("set_") and name.endswith("_pants.png"):
        return os.path.join(STORE, "Sets", "Sets - Smaller Prints", name)
    return None


def main():
    os.makedirs(os.path.join(ROOT, LARGE), exist_ok=True)
    local = {hoodie_photo(h, color, prt): os.path.join(STORE, "Hoodie", file)
             for h in HOODIES for prt, files in hoodie_prints(h) for color, file in files.items()}
    names = sorted({i for p in catalog()["products"] for i in p["images"] if "size-chart" not in i})

    def make(name):
        dest = f"{LARGE}/{os.path.splitext(name)[0]}.webp"
        src = local.get(name) or smaller_print(name) or (os.path.join(STORE, "Sets", "Tracksuits", name) if name.startswith("tracksuit_") else None)
        if not src:
            return get(f"{CDN}{name}?width=2400&format=webp&quality=95", dest)
        out = os.path.join(ROOT, dest)
        if os.path.exists(out):
            return "skip"
        subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", src, "-vf", "scale=2400:2400:flags=lanczos", "-frames:v", "1",
                        "-c:v", "libwebp", "-quality", "92", out], check=True, stdin=subprocess.DEVNULL)
        return "ok"

    with ThreadPoolExecutor(6) as pool:
        done = list(pool.map(make, names))
    print({r: done.count(r) for r in set(done)}, "of", len(names))


if __name__ == "__main__":
    main()
