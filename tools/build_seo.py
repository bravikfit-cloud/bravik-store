"""Keeps Google's old bravik.fit (Shopify) addresses working, and writes sitemap.xml + robots.txt.

The store used to run on Shopify, so Google knows addresses like
  /products/<handle>   /collections/<handle>   /collections/<c>/products/<handle>
  /pages/contact       /policies/<policy>
GitHub Pages would answer those with "404 not found", and Google would drop
them. This script writes a tiny page at each of them that answers 200 and
forwards to the new page at once (meta refresh 0 + canonical, which Google
treats as a permanent redirect), so the old rankings move to the new pages.

Run after tools/build_catalog.py:   python tools/build_seo.py
"""
import html
import json
import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://bravik.fit"
POLICIES = ["refund-policy", "shipping-policy", "privacy-policy", "terms-of-service", "contact-information"]
GENERATED = ["products", "collections", "pages", "policies"]   # folders this script owns


def catalog():
    s = open(os.path.join(ROOT, "assets", "js", "catalog.js"), encoding="utf-8").read()
    return json.loads(s[s.index("{"): s.rindex("}") + 1])


def stub(old_path, new_path, title):
    """Writes ROOT/<old_path>/index.html forwarding to SITE/<new_path>."""
    url = f"{SITE}/{new_path}"
    t, u = html.escape(title), html.escape(url, quote=True)
    page = (f'<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">\n'
            f'<title>{t} | Bravik</title>\n'
            f'<link rel="canonical" href="{u}">\n'
            f'<meta http-equiv="refresh" content="0; url={u}">\n'
            f'<script>location.replace({json.dumps(url)} + location.hash)</script>\n'
            f'</head><body style="background:#0b0b0c;color:#ccc;font-family:sans-serif">'
            f'<p>This page has moved: <a href="{u}">{t}</a></p></body></html>\n')
    folder = os.path.join(ROOT, *old_path.strip("/").split("/"))
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(page)


def main():
    cat = catalog()
    for name in GENERATED:                      # start clean so removed products disappear
        shutil.rmtree(os.path.join(ROOT, name), ignore_errors=True)

    products = {p["handle"]: p["title"] for p in cat["products"]}
    collections = {c["handle"]: c for c in cat["collections"] if c["handle"] != "frontpage"}
    count = 0
    for h, title in products.items():
        stub(f"products/{h}", f"product.html?handle={h}", title); count += 1
    stub("collections/all", "collection.html?handle=all", "All products"); count += 1
    stub("collections", "collection.html?handle=all", "All products"); count += 1
    for h, c in collections.items():
        stub(f"collections/{h}", f"collection.html?handle={h}", c["title"]); count += 1
        for ph in c["products"]:
            if ph in products:
                stub(f"collections/{h}/products/{ph}", f"product.html?handle={ph}", products[ph]); count += 1
    for ph in products:                         # Shopify also served /collections/all/products/<handle>
        stub(f"collections/all/products/{ph}", f"product.html?handle={ph}", products[ph]); count += 1
    stub("pages/contact", "contact.html", "Contact"); count += 1
    for p in POLICIES:
        stub(f"policies/{p}", f"policy.html?p={p}", p.replace("-", " ").title()); count += 1

    urls = [f"{SITE}/", f"{SITE}/collection.html?handle=all", f"{SITE}/contact.html"]
    urls += [f"{SITE}/collection.html?handle={h}" for h in collections]
    urls += [f"{SITE}/product.html?handle={h}" for h in products]
    urls += [f"{SITE}/policy.html?p={p}" for p in POLICIES]
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        f.writelines(f"  <url><loc>{html.escape(u)}</loc></url>\n" for u in urls)
        f.write("</urlset>\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("User-agent: *\nDisallow: /checkout.html\nDisallow: /order.html\n\n"
                f"Sitemap: {SITE}/sitemap.xml\n")
    print(f"{count} old addresses forwarded, {len(urls)} pages in sitemap.xml")


if __name__ == "__main__":
    main()
