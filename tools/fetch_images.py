"""Downloads the store's product and brand images into assets/img as web-optimised WebP.

Run after build_catalog.py:  python tools/fetch_images.py
Already-downloaded files are skipped.
"""
import os
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CDN = "https://cdn.shopify.com/s/files/1/0748/2641/6305/files/"
HEADERS = {"User-Agent": "Mozilla/5.0", "Accept": "image/webp,*/*"}

BRAND = [
    # (source url, saved as)
    (CDN + "bravik-logo-transparent.png?height=240", "assets/img/brand/bravik-logo.png"),
    (CDN + "bravik-athlete-campaign.jpg?width=2000&format=webp", "assets/img/brand/bravik-athlete-campaign.webp"),
    (CDN + "bravik-red-sanctuary.jpg?width=2000&format=webp", "assets/img/brand/bravik-red-sanctuary.webp"),
    (CDN + "bravik-dark-details.jpg?width=1600&format=webp", "assets/img/brand/bravik-dark-details.webp"),
    ("https://fonts.gstatic.com/s/grenze/v18/O4ZOFGb7hR12Bxqt9ErXQpCpkHScylXT6HfiCQ.woff2", "assets/fonts/grenze-600.woff2"),
]


def get(url, dest):
    dest = os.path.join(ROOT, dest)
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return "skip"
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=60) as r:
                data = r.read()
            with open(dest, "wb") as f:
                f.write(data)
            return "ok"
        except Exception as e:  # retry on rate limits / network blips
            err = e
            time.sleep(2 + attempt * 3)
    return f"FAIL {err}"


def main():
    jobs = list(BRAND)
    with open(os.path.join(ROOT, "tools", "image-list.txt"), encoding="utf-8") as f:
        for name in filter(None, (l.strip() for l in f)):
            width = 1600 if "size-chart" in name else 1200
            base = os.path.splitext(name)[0]
            jobs.append((f"{CDN}{name}?width={width}&format=webp", f"assets/img/products/{base}.webp"))
    with ThreadPoolExecutor(6) as ex:
        results = list(ex.map(lambda j: (j[1], get(*j)), jobs))
    fails = [r for r in results if r[1].startswith("FAIL")]
    print(f"total={len(results)} ok={sum(r[1]=='ok' for r in results)} skipped={sum(r[1]=='skip' for r in results)} failed={len(fails)}")
    for f in fails:
        print(*f)


if __name__ == "__main__":
    main()
