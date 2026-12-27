"""Writes the Google Shopping feed: feeds/google-us.xml, plus its photos in assets/img/google/.

One entry per color, sleeve and size of every shirt, pants and shorts design (sets are left out:
they have two colors and thousands of combinations). Prices are in USD without tax, which is what
Google wants for the United States. The EU and UK need prices with VAT, so they need their own feed.

Google rejects main photos with a logo added on top, so the feed uses copies of the product photos
with the corner logo covered. The website's own photos are not touched. Needs ffmpeg for new photos;
photos that already have a copy are skipped (delete the copy after replacing a photo).

Run after tools/build_catalog.py:   python tools/build_feed.py
"""
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode
from xml.sax.saxutils import escape

from build_seo import ROOT, SITE, catalog, product_path, search_title, summary

GENDER = "unisex"
# Delivery to the US, as charged at checkout: the country rate, plus the extra for pants.
# Keep the same as the admin's Delivery page.
US_DELIVERY = 8.97
EXTRA = {"Pants": 2.00}
# Google's product categories: Shirts & Tops, Pants, Shorts
CATEGORY = {"Shirts": 212, "Pants": 204, "Shorts": 207}
KIND = {"Shirts": "Compression Shirts", "Pants": "Oversized Pants", "Shorts": "Gym Shorts"}
PHOTOS = os.path.join(ROOT, "assets", "img", "google")


def base(name):
    return re.sub(r"\.(png|jpe?g)$", "", name, flags=re.I)


def clean_photo(name):
    """Copies a photo with the logo corner covered by the matching (empty) corner on the right, mirrored."""
    src = os.path.join(ROOT, "assets", "img", "products", base(name) + ".webp")
    out = os.path.join(PHOTOS, base(name) + ".jpg")
    if os.path.exists(out):
        return 0
    subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", src, "-filter_complex",
                    "[0]split[a][b];[b]crop=240:175:iw-240:0,hflip[c];[a][c]overlay=0:0,format=yuvj444p",
                    "-frames:v", "1", "-q:v", "3", out], check=True)
    return 1


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower().replace(" print", "")).strip("-")


def entries(p):
    options = dict(p["options"])
    number = re.match(r"bravik-(shirt|pants|shorts)-\d+", p["handle"])[0].replace("bravik-", "")
    delivery = US_DELIVERY + EXTRA.get(p["type"], 0)
    for sleeve in options.get("Sleeve", [None]):
        group = number + ("-" + sleeve.split()[0].lower() if sleeve else "")
        for color in options["Color"]:
            photo = p["vi"][f"{color}|{sleeve}" if sleeve else color]
            for size in options["Size"]:
                choice = {"color": color, **({"sleeve": sleeve} if sleeve else {}), "size": size}
                name = search_title(p)
                if sleeve:
                    name = name.replace("Compression", f"{sleeve} Compression")
                shade = color.replace(" Print", "").replace(" / ", "/")
                yield photo, {
                    "id": f"{group}-{slug(color)}-{size.lower()}",
                    "item_group_id": group,
                    "title": f"Bravik {name} - {shade}, {size}",
                    "description": summary(p["body"].split("<p>Explore more")[0], 5000),
                    "link": f"{SITE}{product_path(p['handle'])}?{urlencode(choice)}",
                    "canonical_link": SITE + product_path(p["handle"]),
                    "image_link": f"{SITE}/assets/img/google/{base(photo)}.jpg",
                    "price": f"{p['price']} USD",
                    "availability": "in_stock",          # made to order: nothing sells out
                    "condition": "new",
                    "brand": "Bravik",
                    "identifier_exists": "no",           # own brand, no barcodes
                    "google_product_category": CATEGORY[p["type"]],
                    "product_type": f"Gothic Gym Wear > {KIND[p['type']]}",
                    "color": shade, "size": size,
                    "gender": GENDER, "age_group": "adult",
                    "shipping": {"country": "US", "service": "Standard delivery", "price": f"{delivery:.2f} USD"},
                }


def tag(key, value):
    if value is None:
        return ""
    if isinstance(value, dict):
        return f"<g:{key}>" + "".join(tag(k, v) for k, v in value.items()) + f"</g:{key}>"
    return f"<g:{key}>{escape(str(value))}</g:{key}>"


def main():
    rows = [e for p in catalog()["products"] if p["type"] in CATEGORY for e in entries(p)]
    os.makedirs(PHOTOS, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        made = sum(pool.map(clean_photo, sorted({photo for photo, _ in rows})))
    os.makedirs(os.path.join(ROOT, "feeds"), exist_ok=True)
    with open(os.path.join(ROOT, "feeds", "google-us.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n'
                f"<title>Bravik</title><link>{SITE}/</link><description>Gothic gym wear</description>\n")
        for _, e in rows:
            f.write("<item>" + "".join(tag(k, v) for k, v in e.items()) + "</item>\n")
        f.write("</channel>\n</rss>\n")
    print(f"{len(rows)} products in feeds/google-us.xml, {made} new photos")


if __name__ == "__main__":
    main()
