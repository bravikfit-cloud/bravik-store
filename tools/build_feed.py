"""Writes the Google Shopping feeds in feeds/, plus their photos in assets/img/google/.

One entry per color, sleeve and size of every shirt, hoodie, pants and shorts design (sets are left out:
they have two colors and thousands of combinations). Prices are in USD, as at checkout; Google converts
them for other countries (https://support.google.com/merchants/answer/7055540).

The price of a listing must be the price on the page, and the page shows EU and UK visitors the price
with VAT. So there is one feed per VAT rate, for the countries that share it:
  google-us.xml       no VAT added: United States, Norway, Switzerland, Liechtenstein, Ukraine
  google-vat-20.xml   prices and delivery with 20% VAT, and so on
Each is a separate source in Merchant Center, set to the countries that this script prints.

Google rejects main photos with a logo added on top, so the feed uses copies of the product photos
with the corner logo covered. The website's own photos are not touched. Needs ffmpeg for new photos;
photos that already have a copy are skipped (delete the copy after replacing a photo).

Run after tools/build_catalog.py:   python tools/build_feed.py
"""
import json
import math
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode
from urllib.request import urlopen
from xml.sax.saxutils import escape

from build_seo import ROOT, SITE, catalog, product_path, search_title, summary

GENDER = "unisex"
# Where the products are shown: the same countries as in Merchant Center (Business info, Countries).
COUNTRIES = ("US AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LI LT LU MT NL NO PL PT RO SK ES SE CH UA GB").split()
# Delivery is the country's rate, read from the live store, plus the extra for pants and hoodies
# (extra_per_item in the backend: keep the same).
STORE_API = "https://bravik-backend.onrender.com/api/store/shipping?country="
EXTRA = {"Pants": 2.00, "Hoodies": 2.00}
# Google's product categories: Shirts & Tops (hoodies too), Pants, Shorts
CATEGORY = {"Shirts": 212, "Hoodies": 212, "Pants": 204, "Shorts": 207}
KIND = {"Shirts": "Compression Shirts", "Hoodies": "Zip Up Hoodies", "Pants": "Oversized Pants", "Shorts": "Gym Shorts"}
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


def delivery_rate(country):
    with urlopen(STORE_API + country, timeout=60) as answer:
        methods = json.load(answer)
    return country, min(m["rate_cents"] for m in methods) / 100


def vat_rates():
    """The rates checkout uses, from assets/js/shipping.js (generated from the backend's config.yaml)."""
    with open(os.path.join(ROOT, "assets", "js", "shipping.js"), encoding="utf-8") as f:
        return json.loads(re.search(r"BRAVIK_TAX = (\{.*?\});", f.read())[1])["percent"]


def with_vat(amount, percent):
    """Rounded like withTax in app.js."""
    c = round(float(amount) * 100)
    return f"{(c + math.floor(c * percent / 100 + 1e-9 + 0.5)) / 100:.2f}"


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower().replace(" print", "")).strip("-")


def entries(p, rates, vat):
    options = dict(p["options"])
    number = re.match(r"bravik-(shirt|hoodie|pants|shorts)-\d+", p["handle"])[0].replace("bravik-", "")
    delivery = [{"country": c, "service": "Standard delivery", "price": f"{with_vat(r + EXTRA.get(p['type'], 0), vat)} USD"}
                for c, r in rates.items()]
    for sleeve in options.get("Sleeve", [None]):
        group = number + ("-" + sleeve.split()[0].lower() if sleeve else "")
        for color in options["Color"]:
            photo = p["vi"][f"{color}|{sleeve}" if sleeve else color]
            for size in options["Size"]:
                choice = {"color": color, **({"sleeve": sleeve} if sleeve else {}), "size": size}
                page = {"currency": "USD", **({"market": next(iter(rates))} if vat else {})}
                name = search_title(p)
                if sleeve:
                    name = name.replace("Compression", f"{sleeve} Compression")
                shade = color.replace(" Print", "").replace(" / ", "/")
                yield photo, {
                    "id": f"{group}-{slug(color)}-{size.lower()}" + (f"-vat{slug(str(vat))}" if vat else ""),
                    "item_group_id": group,
                    "title": f"Bravik {name} - {shade}, {size}",
                    "description": summary(re.split("<h3>|<p>Explore more", p["body"])[0], 5000),
                    "link": f"{SITE}{product_path(p['handle'])}?{urlencode({**choice, **page})}",
                    "canonical_link": SITE + product_path(p["handle"]),
                    "image_link": f"{SITE}/assets/img/google/{base(photo)}.jpg",
                    "price": f"{with_vat(p['price'], vat)} USD",
                    "availability": "in_stock",          # made to order: nothing sells out
                    "condition": "new",
                    "brand": "Bravik",
                    "identifier_exists": "no",           # own brand, no barcodes
                    "google_product_category": CATEGORY[p["type"]],
                    "product_type": f"Gothic Gym Wear > {KIND[p['type']]}",
                    "color": shade, "size": size,
                    "gender": GENDER, "age_group": "adult",
                    "shipping": delivery,
                }


def tag(key, value):
    if value is None:
        return ""
    if isinstance(value, list):
        return "".join(tag(key, v) for v in value)
    if isinstance(value, dict):
        return f"<g:{key}>" + "".join(tag(k, v) for k, v in value.items()) + f"</g:{key}>"
    return f"<g:{key}>{escape(str(value))}</g:{key}>"


def write_feed(name, rows):
    with open(os.path.join(ROOT, "feeds", name), "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n'
                f"<title>Bravik</title><link>{SITE}/</link><description>Gothic gym wear</description>\n")
        for _, e in rows:
            f.write("<item>" + "".join(tag(k, v) for k, v in e.items()) + "</item>\n")
        f.write("</channel>\n</rss>\n")


def main():
    products = [p for p in catalog()["products"] if p["type"] in CATEGORY]
    with ThreadPoolExecutor(4) as pool:
        rates = dict(pool.map(delivery_rate, COUNTRIES))
    percent = vat_rates()
    groups = {}
    for c in COUNTRIES:
        groups.setdefault(percent.get(c, 0), {})[c] = rates[c]
    os.makedirs(PHOTOS, exist_ok=True)
    os.makedirs(os.path.join(ROOT, "feeds"), exist_ok=True)
    photos = set()
    for vat, countries in sorted(groups.items()):
        rows = [e for p in products for e in entries(p, countries, vat)]
        photos |= {photo for photo, _ in rows}
        name = f"google-vat-{slug(str(vat))}.xml" if vat else "google-us.xml"
        write_feed(name, rows)
        print(f"{name}: {len(rows)} products for {' '.join(countries)}")
    with ThreadPoolExecutor(4) as pool:
        print(sum(pool.map(clean_photo, sorted(photos))), "new photos")


if __name__ == "__main__":
    main()
