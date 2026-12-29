"""Turns the hoodie mockups in ../Hoodie into website photos (WebP) in assets/img/products/.

Every color gets its mockup (1200 px). No close-ups: the owner does not want zoomed-in photos. Photos that exist are skipped: delete one to make it again. Needs ffmpeg.

Run after adding a hoodie to HOODIES in build_catalog.py:   python tools/import_hoodies.py
"""
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

from build_catalog import HOODIES, HOODIE_CHART, ROOT, hoodie_photo, hoodie_prints

STORE = os.path.dirname(ROOT)
OUT = os.path.join(ROOT, "assets", "img", "products")


def convert(job):
    src, name, filters = job
    out = os.path.join(OUT, os.path.splitext(name)[0] + ".webp")
    if os.path.exists(out):
        return 0
    subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", src, "-vf", filters, "-frames:v", "1",
                    "-c:v", "libwebp", "-quality", "86", out], check=True, stdin=subprocess.DEVNULL)
    return 1


def main():
    jobs = [(os.path.join(STORE, "Bravik Size Chart", "Bravik Hoodie Size Chart updated.png"), HOODIE_CHART, "null")]
    for h in HOODIES:
        for prt, files in hoodie_prints(h):
            for color, file in files.items():
                src = os.path.join(STORE, "Hoodie", file)
                jobs.append((src, hoodie_photo(h, color, prt), "scale=1200:1200:flags=lanczos"))
    with ThreadPoolExecutor(4) as pool:
        print(sum(pool.map(convert, jobs)), "new photos of", len(jobs))


if __name__ == "__main__":
    main()
