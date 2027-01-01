"""Writes the real product and collection pages, plus sitemap.xml + robots.txt.

  /products/<handle>/      one page per product
  /collections/<handle>/   one page per collection (and /collections/all/)
  /policies/<policy>/      one page per store policy (text from assets/js/policies.js)

Each page carries its own title, description, canonical address, link preview, product data
(JSON-LD) and readable content in the HTML itself, so search engines and link previews don't
have to run JavaScript. app.js then draws the full interactive page over the same content.

Other addresses Google may know from the Shopify days (/collections/<c>/products/<handle>,
/pages/contact) get a tiny page that forwards at once (meta refresh 0 +
canonical, which Google treats as a permanent redirect).

Run after tools/build_catalog.py:   python tools/build_seo.py
"""
import html
import json
import os
import re
import shutil

from stamp import stamp

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://bravik.fit"
POLICIES = {   # policy: its description in search results
    "refund-policy": "How returns, exchanges and refunds work at Bravik: 14-day returns, how to start one, and what to do if an item arrives damaged.",
    "shipping-policy": "Bravik delivery times by country, order processing, tracking, and how customs duties and taxes work for your order.",
    "privacy-policy": "What information Bravik collects when you visit or buy, how it is used, who it is shared with, and your rights over it.",
    "terms-of-service": "The terms that apply when you use bravik.fit or buy gothic gym wear from Bravik.",
    "contact-information": "Bravik's store name, address and email for questions about an order.",
}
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


def esc(s):
    return html.escape(str(s), quote=True)


def image(name):
    return "/assets/img/products/" + re.sub(r"\.(png|jpe?g)$", "", name, flags=re.I) + ".webp"


def product_path(handle):
    return f"/products/{handle}/"


def collection_path(handle):
    return f"/collections/{handle}/"


def local_links(body):
    """/products/x and /collections/x in descriptions -> the exact page address (with the final slash)."""
    return re.sub(r'href="/(products|collections)/([^"?/]+)[^"]*"', r'href="/\1/\2/"', body)


def summary(body, limit=155):
    """The start of a description as plain text, cut at a whole word."""
    text = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", body))).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit + 1]
    stop = cut.rfind(". ")
    if stop >= 90:
        return cut[:stop + 1]
    return cut[:cut.rfind(" ")].rstrip(" ,;:-–—") + "…"


def search_title(p):
    """The product's name the way people search for it."""
    if p.get("group") == "tracksuits":
        return f"{p['design']} Gothic Tracksuit, Zip Up Hoodie + Pants"
    if p["type"] == "Sets":
        return p["title"].split("|", 1)[1].strip() + " Set"
    design = p["design"]
    if p["type"] == "Shirts":
        return f"{design} Gothic Compression Shirt"
    if p["type"] == "Hoodies":
        return f"{design} Oversized Zip Up Hoodie"
    if p["type"] == "Pants":
        return f"{design} Oversized Gym Pants"
    return f"{design} Gym Shorts"


COLLECTION_TITLES = {
    "all": "Gothic Gym Wear: Shirts, Hoodies, Pants & Shorts",
    "shirts": "Gothic Compression Shirts",
    "hoodies": "Oversized Zip Up Hoodies, Gothic & Y2K",
    "pants": "Oversized Gothic Gym Pants",
    "shorts": "Gothic Gym Shorts",
    "sets": "Matching Gothic Gym Sets & Tracksuits",
    "shorts-sets": "Gothic Compression Shirt & Shorts Sets",
    "shirt-sets": "Gothic Compression Shirt & Pants Sets",
    "tracksuits": "Gothic Tracksuits, Zip Up Hoodie & Pants Sets",
    "thorn-series": "Thorn Series Gothic Gym Wear",
    "tribal-series": "Tribal Compression Shirts, Pants & Shorts",
    "gothic-lettering": "Gothic Lettering Gym Wear",
    "no-gi-mma-kit": "Gothic No-Gi & MMA Training Kit",
}
ALL = {
    "handle": "all", "title": "All pieces",
    "description": "<p>Every Bravik design in one place — gothic compression shirts, zip up hoodies, oversized pants, "
                   "gym shorts and matching sets. Find your design, explore the colors, and make it your own.</p>",
}   # the same words as COLLECTIONS.all in app.js
CATEGORY = {"Shirts": ("shirts", "Compression Shirts"), "Hoodies": ("hoodies", "Oversized Hoodies"),
            "Pants": ("pants", "Oversized Pants"),
            "Shorts": ("shorts", "Shorts")}
SET_GROUPS = {"shorts-sets": "Shorts Sets", "shirt-sets": "Shirt Sets", "tracksuits": "Tracksuits"}   # as in app.js


def json_ld(*items):
    out = ""
    for item in items:
        data = json.dumps({"@context": "https://schema.org", **item}, ensure_ascii=False).replace("<", "\\u003c")
        out += f'  <script type="application/ld+json">{data}</script>\n'
    return out


def breadcrumbs(*steps):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": name, "item": SITE + path}
        for i, (name, path) in enumerate(steps, 1)]}


# Sets the light or dark theme before the page shows: the visitor's own choice, or else their device's.
# The pages written by hand (index.html, contact.html, ...) carry the same line.
THEME = '''<script>(function(d,t){try{t=localStorage.getItem("bravik-theme")}catch(e){}t=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.documentElement.dataset.theme=t;if(t=="light")d.querySelector("meta[name=theme-color]").content="#ffffff"})(document)</script>'''


def write_page(path, kind, handle, title, description, picture, main, data, og_type="website"):
    t, d, u = esc(f"{title} | Bravik"), esc(description), esc(SITE + path)
    page = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t}</title>
  <meta name="description" content="{d}">
  <link rel="canonical" href="{u}">
  <meta name="theme-color" content="#0b0b0c">
  {THEME}
  <meta property="og:site_name" content="Bravik">
  <meta property="og:type" content="{og_type}">
  <meta property="og:url" content="{u}">
  <meta property="og:title" content="{t}">
  <meta property="og:description" content="{d}">
  <meta property="og:image" content="{esc(SITE + picture)}">
  <meta name="twitter:card" content="summary_large_image">
{data}  <link rel="icon" type="image/png" href="/assets/img/brand/bravik-logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="preload" href="/assets/fonts/grenze-600.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/bravik.css">
</head>
<body data-page="{kind}" data-handle="{esc(handle)}">
  <main id="main">{main}</main>
  <script src="/assets/js/config.js"></script>
  <script src="/assets/js/catalog.js"></script>
  <script src="/assets/js/shipping.js"></script>
  <script src="/assets/js/policies.js"></script>
  <script src="/assets/js/app.js"></script>
</body>
</html>
"""
    folder = os.path.join(ROOT, *path.strip("/").split("/"))
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, "index.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(page)


def card(p):
    return (f'<article class="br-lux-card"><a href="{product_path(p["handle"])}"><div class="br-lux-card__media">'
            f'<img class="br-lux-card__image" src="{esc(image(p["images"][0]))}" alt="{esc(p["title"])}" loading="lazy" width="600" height="600"></div></a>'
            f'<div class="br-lux-card__info"><div><h3><a href="{product_path(p["handle"])}">{esc(p["title"])}</a></h3></div>'
            f'<p class="br-lux-card__price">${p["price"]}</p></div></article>')


def product_page(p, products):
    path = product_path(p["handle"])
    group = p.get("group")
    cat_handle, cat_name = (group, SET_GROUPS[group]) if group else CATEGORY[p["type"]]
    above = [("Sets", collection_path("sets"))] if group else []
    name, description = search_title(p), summary(p["body"])
    photos = [i for i in p["images"] if "size-chart" not in i]
    data = json_ld(
        {"@type": "Product", "name": name, "description": summary(p["body"], 5000), "sku": p["handle"],
         "image": [SITE + image(i) for i in photos[:10]], "category": cat_name,
         "brand": {"@type": "Brand", "name": "Bravik"},
         "offers": {"@type": "Offer", "url": SITE + path, "price": p["price"], "priceCurrency": "USD",
                    "availability": "https://schema.org/InStock",      # made to order: nothing sells out
                    "itemCondition": "https://schema.org/NewCondition"}},
        breadcrumbs(("Home", "/"), *above, (cat_name, collection_path(cat_handle)), (name, path)))
    options = "".join(f"<li>{esc(n)}: {esc(', '.join(v))}</li>" for n, v in p["options"])
    # the same four "You may also like" pieces as app.js
    related = [x for x in products if (x["type"], x.get("group")) == (p["type"], group) and x["handle"] != p["handle"]]
    start = products.index(p) % max(1, len(related))
    related = (related[start:] + related[:start])[:4]
    main = (f'<div class="breadcrumbs"><span><a href="{collection_path("all")}">The collection</a> &nbsp;/&nbsp; '
            f'{"".join(f"""<a href="{u}">{n}</a> &nbsp;/&nbsp; """ for n, u in above)}'
            f'<a href="{collection_path(cat_handle)}">{esc(cat_name if group else p["type"])}</a></span></div>'
            f'<div class="page"><div class="product"><div class="gallery"><div class="gallery__main">'
            f'<img src="{esc(image(photos[0]))}" alt="{esc(name)}"></div></div>'
            f'<div class="product__panel"><h1 class="product__title">{esc(p["title"])}</h1>'
            f'<div class="price-row"><span class="price">${p["price"]}</span></div>'
            f'<div class="rte"><ul>{options}</ul>{local_links(p["body"])}</div></div></div>'
            f'<section class="related br-lux"><h2>You may also like</h2><div class="br-lux-products">'
            f'{"".join(card(x) for x in related)}</div></section></div>')
    write_page(path, "product", p["handle"], name, description, image(photos[0]), main, data, "product")


def policy_texts():
    """{policy: (title, html)} from policies.js, the same text app.js shows."""
    s = open(os.path.join(ROOT, "assets", "js", "policies.js"), encoding="utf-8").read()
    found = {k: (t, body.strip()) for k, t, body in re.findall(r'"([a-z-]+)": \{ title: "([^"]+)", html: `(.*?)`', s, re.S)}
    missing = set(POLICIES) - {k for k, (_, body) in found.items() if len(body) > 50 and "${" not in body}
    if missing:
        raise SystemExit(f"policies.js: no text found for {sorted(missing)}")
    return found


def policy_page(handle, title, body):
    path = f"/policies/{handle}/"
    main = (f'<div class="page" style="max-width:860px;margin:0 auto"><h1 class="page-title" style="margin-bottom:28px">'
            f'{esc(title)}</h1><div class="rte">{local_links(body)}</div></div>')
    write_page(path, "policy", handle, title, POLICIES[handle], "/assets/img/brand/bravik-athlete-campaign.webp", main,
               json_ld(breadcrumbs(("Home", "/"), (title, path))))


def set_tiles():
    """Links to the three kinds of sets, at the top of the Sets page and of each kind's own page."""
    return ('<nav class="set-tiles" aria-label="Kinds of sets">'
            + "".join(f'<a href="{collection_path(h)}"><span><strong>{n}</strong></span></a>' for h, n in SET_GROUPS.items()) + "</nav>")


def collection_page(c, items):
    path = collection_path(c["handle"])
    data = json_ld(
        {"@type": "CollectionPage", "name": COLLECTION_TITLES.get(c["handle"], c["title"]), "url": SITE + path,
         "mainEntity": {"@type": "ItemList", "numberOfItems": len(items), "itemListElement": [
             {"@type": "ListItem", "position": i, "url": SITE + product_path(p["handle"])} for i, p in enumerate(items, 1)]}},
        breadcrumbs(("Home", "/"), *([("Sets", collection_path("sets"))] if c.get("parent") else []), (c["title"], path)))
    above = f'<a href="{collection_path("sets")}">Sets</a> &nbsp;/&nbsp; ' if c.get("parent") else ""
    tiles = set_tiles() if "sets" in (c["handle"], c.get("parent")) else ""
    more = f'<section class="collection-more rte">{local_links(c["more"])}</section>' if c.get("more") else ""
    main = (f'<div class="breadcrumbs"><span><a href="/">Home</a> &nbsp;/&nbsp; {above}{esc(c["title"])}</span></div>'
            f'<div class="page br-lux"><div class="collection-head"><div><p class="br-lux-kicker">The collection</p>'
            f'<h1 class="page-title">{esc(c.get("heading", c["title"]))}</h1></div><div class="rte">{local_links(c["description"])}</div></div>'
            f'{tiles}<div class="br-lux-products">{"".join(card(p) for p in items)}</div>{more}</div>')
    write_page(path, "collection", c["handle"], COLLECTION_TITLES.get(c["handle"], c["title"]),
               summary(c["description"]), image(items[0]["images"][0]), main, data)


def main():
    cat = catalog()
    for name in GENERATED:                      # start clean so removed products disappear
        shutil.rmtree(os.path.join(ROOT, name), ignore_errors=True)

    products = cat["products"]
    by_handle = {p["handle"]: p for p in products}
    collections = {c["handle"]: c for c in cat["collections"] if c["handle"] != "frontpage"}
    all_items = [by_handle[h] for name in ("shirts", "hoodies", "pants", "shorts", "sets") for h in collections[name]["products"]]

    for p in products:
        product_page(p, products)
    collection_page(ALL, all_items)
    for c in collections.values():
        collection_page(c, [by_handle[h] for h in c["products"] if h in by_handle])

    count = 0
    stub("collections", "collections/all/", "All products"); count += 1
    for h, c in collections.items():
        for ph in c["products"]:
            if ph in by_handle:
                stub(f"collections/{h}/products/{ph}", f"products/{ph}/", by_handle[ph]["title"]); count += 1
    for ph, p in by_handle.items():             # Shopify also served /collections/all/products/<handle>
        stub(f"collections/all/products/{ph}", f"products/{ph}/", p["title"]); count += 1
    stub("pages/contact", "contact.html", "Contact"); count += 1
    stub("pages/refund-return-policy", "policies/refund-policy/", "Refund policy"); count += 1
    stub("pages/terms-of-service", "policies/terms-of-service/", "Terms of service"); count += 1
    texts = policy_texts()
    for p in POLICIES:
        policy_page(p, *texts[p])

    urls = [f"{SITE}/", SITE + collection_path("all"), f"{SITE}/contact.html"]
    urls += [SITE + collection_path(h) for h in collections]
    urls += [SITE + product_path(h) for h in by_handle]
    urls += [f"{SITE}/policies/{p}/" for p in POLICIES]
    # the same list under two names: Search Console kept answering "Couldn't fetch" for sitemap.xml (December 2026)
    for name in ("sitemap.xml", "sitemap-pages.xml"):
        with open(os.path.join(ROOT, name), "w", encoding="utf-8", newline="\n") as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
            f.writelines(f"  <url><loc>{html.escape(u)}</loc></url>\n" for u in urls)
            f.write("</urlset>\n")
    with open(os.path.join(ROOT, "robots.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write("User-agent: *\nDisallow: /checkout.html\nDisallow: /order.html\n\n"
                f"Sitemap: {SITE}/sitemap.xml\nSitemap: {SITE}/sitemap-pages.xml\n")
    print(f"{len(products)} product pages, {len(collections) + 1} collection pages, {len(POLICIES)} policy pages, "
          f"{count} old addresses forwarded, {len(urls)} pages in sitemap.xml")
    stamp()


if __name__ == "__main__":
    main()
