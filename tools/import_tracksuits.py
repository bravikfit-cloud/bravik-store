"""Makes the tracksuit mockups in ../Sets/Tracksuits from the hoodie and pants mockups, and their website photos (WebP).

One mockup per tracksuit, or one per print where the hoodie has a choice of prints. Mockups and photos
that exist are skipped: delete one to make it again. Needs ffmpeg and Node.

Run after adding a line to TRACKSUITS in build_catalog.py:   python tools/import_tracksuits.py
"""
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

from build_catalog import HOODIES, PANTS, ROOT, TRACKSUITS, hoodie_prints, tracksuit_mock
from import_hoodies import OUT, STORE, convert

MOCKUPS = os.path.join(STORE, "Sets", "Tracksuits")
VIEW = {"White": 1, "Black": 5}      # file number of the front view in the pants folders


def make(job):
    hoodie, pants, name = job
    out = os.path.join(MOCKUPS, name)
    if not os.path.exists(out):
        subprocess.run(["node", os.path.join(ROOT, "tools", "make_tracksuit.js"), hoodie, pants, out], check=True)
    return convert((out, name, "scale=1200:1200:flags=lanczos"))


def main():
    os.makedirs(MOCKUPS, exist_ok=True)
    hoodies, folders = {h["slug"]: h for h in HOODIES}, {p["slug"]: int(p["num"]) for p in PANTS}
    jobs = []
    for h, pa, color in TRACKSUITS:
        pants = os.path.join(STORE, "Pants", "Pants - Smaller Prints", f"Pants {folders[pa]}", f"{VIEW[color]}.png")
        jobs += [(os.path.join(STORE, "Hoodie", files[color]), pants, tracksuit_mock(h, pa, prt)) for prt, files in hoodie_prints(hoodies[h])]
    with ThreadPoolExecutor(3) as pool:
        print(sum(pool.map(make, jobs)), "new photos of", len(jobs))


if __name__ == "__main__":
    main()
