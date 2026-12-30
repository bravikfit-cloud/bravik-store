"""Builds assets/js/catalog.js — the full Bravik product catalog.

Product data mirrors the bravik.fit Shopify store (December 2026):
titles, prices, compare-at prices, option names/values, image order,
colour -> image mapping and descriptions. Matching sets are generated
from their shirt + bottom pieces exactly as the store builds them.

Run:  python tools/build_catalog.py
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "js", "catalog.js")

SHIRT_PRICE = ("26.30", "35.07")
PANTS_PRICE = ("27.40", "36.53")
SHORTS_PRICE = ("27.60", "36.80")
SET_PRICE = ("49.70", "66.27")

SHIRT_SIZES = ["S", "M", "L", "XL", "2XL"]
PANTS_SIZES = ["S", "M", "L", "XL", "2XL", "3XL"]
SHORTS_SIZES = ["S", "M", "L", "XL"]
SHIRT_CHART = "bravik-shirts-size-chart.jpg"
SHORTS_CHART = "bravik-shorts-size-chart.png"
SET_PANTS_CHART = "bravik-pants-size-chart_b2d0fc5e-ff74-4e99-a67e-9e7823666b7d.jpg"

# ---------------------------------------------------------------- shirts
SHIRT_FOOT = (
    "<p>A close-fitting compression-shirt silhouette with a crew neckline. Pair it with Bravik pants for a coordinated training look.</p>"
    "{printnote}"
    "<ul>\n<li>Gothic graphic design</li>\n<li>Short and long-sleeve options</li>\n<li>Sizes S, M, L, XL and 2XL</li>\n</ul>"
    "<p>Choose your size by your chest. The chest sizes in the size guide are body measurements in centimeters, so measure around the fullest part of your chest and pick the closest size.</p>"
    "<p>Explore more <a href=\"/collections/shirts\">gothic compression shirts</a>, or pair this design with "
    "<a href=\"/collections/pants\">oversized gym pants</a> and <a href=\"/collections/shorts\">gym shorts</a>.</p>"
)
SHIRT_PRINTNOTE = "<p>The color selection shows the shirt color followed by its print color.</p>"

LS, SS = "Long Sleeve", "Short Sleeve"

# num, slug, name, colors, sleeve order, extra front-back colour slugs, view numbers, has model-back, colour|sleeve -> view, intro
SHIRTS = [
    ("12", "thorn-cross", "Thorn Cross", ["White", "Black", "Grey"], [LS, SS], ["white", "grey"],
     [13, 19, 20, 21, 11, 14], True,
     {"White|LS": 13, "Black|SS": 19, "White|SS": 20, "Grey|SS": 21, "Black|LS": 11, "Grey|LS": 14},
     "A sparse, angular thorn motif crosses the chest, with a longer matching graphic down the back."),
    ("11", "thorn-wings", "Thorn Wings", ["Grey", "Black", "White"], [SS, LS], ["white", "grey"],
     [21, 19, 20, 8, 10, 12], True,
     {"Grey|SS": 21, "Black|SS": 19, "White|SS": 20, "Black|LS": 8, "White|LS": 10, "Grey|LS": 12},
     "Layered pointed wings spread across the chest, balanced by a compact thorn motif on the back."),
    ("10", "skull-web", "Skull Web", ["Black", "Grey"], [SS, LS], ["grey"],
     [13, 14, 6, 8], True,
     {"Black|SS": 13, "Grey|SS": 14, "Black|LS": 6, "Grey|LS": 8},
     "A skull-centered chest graphic is matched with a web-like skeletal design across the back."),
    ("09", "ravage", "Ravage", ["White", "Black", "Grey"], [SS, LS], ["white", "grey"],
     [10, 9, 11, 3, 4, 5], False,
     {"White|SS": 10, "Black|SS": 9, "Grey|SS": 11, "Black|LS": 3, "White|LS": 4, "Grey|LS": 5},
     "Red Ravage lettering and an intricate winged back graphic create a forceful gothic statement."),
    ("08", "divinity", "Divinity", ["Black", "White", "Grey"], [LS, SS], ["white", "grey"],
     [6, 9, 10, 11, 7, 8], False,
     {"Black|LS": 6, "Black|SS": 9, "White|SS": 10, "Grey|SS": 11, "White|LS": 7, "Grey|LS": 8},
     "Red Divinity lettering takes the chest, while a symmetrical thorn crest completes the back."),
    ("06", "ember-sigil", "Ember Sigil", ["Grey", "Black"], [LS, SS], ["grey"],
     [5, 7, 8, 4], False,
     {"Grey|LS": 5, "Black|SS": 7, "Grey|SS": 8, "Black|LS": 4},
     "An orange flame-like chest emblem is paired with expansive thorn artwork on the back."),
    ("05", "bloodwing", "Bloodwing", ["Black / Red Print", "Black / Silver Print", "White / Red Print", "Grey / Red Print"],
     [SS, LS], ["white-red-print", "grey-red-print", "black-silver-print"],
     [16, 4, 2, 17, 18, 12, 13, 14], False,
     {"Black / Red Print|SS": 16, "Black / Silver Print|SS": 4, "Black / Silver Print|LS": 2, "White / Red Print|SS": 17,
      "Grey / Red Print|SS": 18, "Black / Red Print|LS": 12, "White / Red Print|LS": 13, "Grey / Red Print|LS": 14},
     "A curved winged chest emblem and a descending spine motif give this design a distinctive gothic silhouette."),
    ("04", "emerald-wings", "Emerald Wings", ["White", "Black", "Grey"], [LS, SS], ["white", "grey"],
     [7, 10, 11, 12, 6, 8], False,
     {"White|LS": 7, "Black|SS": 10, "White|SS": 11, "Grey|SS": 12, "Black|LS": 6, "Grey|LS": 8},
     "Green wing-like artwork stretches across the chest and back, with matching arm graphics on the long-sleeve version."),
    ("03", "twin-fang", "Twin Fang",
     ["Grey / Teal Print", "Black / Blue Print", "White / Blue Print", "Grey / Blue Print", "Black / Teal Print", "White / Teal Print"],
     [SS, LS], ["white-blue-print", "grey-blue-print", "black-teal-print", "white-teal-print", "grey-teal-print"],
     [30, 10, 11, 12, 6, 7, 8, 28, 29, 24, 25, 26], False,
     {"Grey / Teal Print|SS": 30, "Black / Blue Print|SS": 10, "White / Blue Print|SS": 11, "Grey / Blue Print|SS": 12,
      "Black / Blue Print|LS": 6, "White / Blue Print|LS": 7, "Grey / Blue Print|LS": 8, "Black / Teal Print|SS": 28,
      "White / Teal Print|SS": 29, "Black / Teal Print|LS": 24, "White / Teal Print|LS": 25, "Grey / Teal Print|LS": 26},
     "Twin pointed graphics frame the chest, with a layered tribal crest across the back."),
    ("02", "inferno-sigil", "Inferno Sigil",
     ["Black / Orange Print", "White / Orange Print", "Grey / Orange Print", "Black / Purple Print", "White / Purple Print", "Grey / Purple Print"],
     [LS, SS], ["white-orange-print", "grey-orange-print", "black-purple-print", "white-purple-print", "grey-purple-print"],
     [6, 10, 11, 12, 7, 8, 28, 29, 30, 24, 25, 26], False,
     {"Black / Orange Print|LS": 6, "Black / Orange Print|SS": 10, "White / Orange Print|SS": 11, "Grey / Orange Print|SS": 12,
      "White / Orange Print|LS": 7, "Grey / Orange Print|LS": 8, "Black / Purple Print|SS": 28, "White / Purple Print|SS": 29,
      "Grey / Purple Print|SS": 30, "Black / Purple Print|LS": 24, "White / Purple Print|LS": 25, "Grey / Purple Print|LS": 26},
     "A compact chest sigil meets sweeping, pointed artwork on the back for a bold gothic look."),
    ("01", "thorn-crest", "Thorn Crest",
     ["White / Silver Print", "Black / Silver Print", "Grey / Silver Print", "Black / Red Print", "White / Red Print", "Grey / Red Print"],
     [SS, LS], ["white-red-print", "grey-red-print", "white-silver-print"],
     [11, 10, 12, 6, 7, 8, 28, 29, 30, 24, 25, 26], False,
     {"White / Silver Print|SS": 11, "Black / Silver Print|SS": 10, "Grey / Silver Print|SS": 12, "Black / Silver Print|LS": 6,
      "White / Silver Print|LS": 7, "Grey / Silver Print|LS": 8, "Black / Red Print|SS": 28, "White / Red Print|SS": 29,
      "Grey / Red Print|SS": 30, "Black / Red Print|LS": 24, "White / Red Print|LS": 25, "Grey / Red Print|LS": 26},
     "A sharp thorn crest sits at the chest, paired with an elongated gothic motif across the back."),
]

# ---------------------------------------------------------------- pants
PANT_COLORS6 = ["White", "Forest Green", "Black", "Navy", "Slate Blue", "Burgundy"]
PANTS_FOOT = (
    "<p>Check the size guide before choosing your size. Measurements are shown in centimeters.</p>"
    "<p>Explore more <a href=\"/collections/pants\">oversized gym pants</a>, or complete your look with "
    "<a href=\"/collections/shirts\">gothic compression shirts</a>.</p>"
)


def pants_body(p1, p2, bullet):
    return (f"<p>{p1}</p><p>{p2}</p><ul>\n<li>{bullet}</li>\n<li>Drawstring waist</li>\n"
            f"<li>Sizes S, M, L, XL, 2XL and 3XL</li>\n</ul>" + PANTS_FOOT)


def slug(c):
    return c.lower().replace(" / ", "-").replace(" ", "-")


# Front views only (odd view numbers); the even ones are the plain backs and are not shown.
PANTS = [
    # handle-num, folder-num, slug, name, colors, image order (view numbers or None), chart, body
    dict(num="06", slug="gothic-thorn", name="Gothic Thorn", colors=PANT_COLORS6,
         images=[f"bravik-pants-06-updated-{c}-front.png" for c in ["burgundy", "white", "forest-green", "black", "navy", "slate-blue"]],
         vi={c: f"bravik-pants-06-updated-{slug(c)}-front.png" for c in PANT_COLORS6},
         chart="bravik-pants-size-chart_0c4beee6-d0eb-4c4d-804f-bebfbadfa7cc.jpg",
         body=pants_body("Gothic thorn graphics sweep across both legs, giving these drawstring pants a bold, balanced finish.",
                         "Choose from six colors and pair them with a Bravik compression shirt for a coordinated look.",
                         "Gothic thorn artwork on both legs")),
    dict(num="05", slug="thorn-script", name="Thorn Script", colors=PANT_COLORS6, views=("5", [9, 1, 3, 5, 7, 11]),
         chart="bravik-pants-size-chart_f7a02b65-ce90-41b3-8154-ed0c2431a0a8.jpg",
         body=pants_body("Fine thorn graphics meet a script detail in a design that rewards a closer look. Thorn Script offers a more intricate take on Bravik’s gothic style.",
                         "Wear these drawstring pants with simple layers to let the linework speak.",
                         "Thorn artwork with a script detail")),
    dict(num="04", slug="crimson-thorn", name="Crimson Thorn", colors=["White", "Black", "Navy"], views=("4", [7, 1, 5]),
         vimap={"White": 1, "Black": 5, "Navy": 7},
         chart="bravik-pants-size-chart_8b744976-ff98-4d5b-96a9-a45395a6ad65.jpg",
         body=pants_body("Crimson thorn graphics stand out against the base color, bringing a red accent to Bravik’s gothic aesthetic.",
                         "These drawstring pants make a bold pairing with black layers and understated tops.",
                         "Contrasting crimson thorn artwork")),
    dict(num="03", slug="split-thorn", name="Split Thorn", colors=PANT_COLORS6, views=("3", [5, 1, 3, 7, 9, 11]),
         chart="bravik-pants-size-chart_788e7210-6051-418b-bab7-fe44d7e939e3.jpg",
         body=pants_body("Sweeping thorn graphics trace both legs for a sharp, graphic silhouette. Split Thorn brings Bravik’s dark visual language to a drawstring pant.",
                         "Style them with a pared-back top to keep the split artwork in focus.",
                         "Sweeping thorn artwork across both legs")),
    dict(num="02", slug="twin-tribal", name="Twin Tribal", colors=PANT_COLORS6, views=("2", [3, 1, 5, 7, 9, 11]),
         chart="bravik-pants-size-chart_b4d82b3e-aa62-4eab-845a-a839eee209d6.jpg",
         body=pants_body("Mirrored tribal graphics bring balance and impact to these drawstring pants. Twin Tribal puts the artwork on both legs for a strong, symmetrical look.",
                         "Choose your color and make them the statement piece in your gymwear or everyday rotation.",
                         "Symmetrical tribal artwork")),
    dict(num="01", slug="diagonal-thorn", name="Diagonal Thorn", colors=PANT_COLORS6, views=("1", [1, 3, 5, 7, 9, 11]),
         chart="bravik-pants-size-chart_b2d0fc5e-ff74-4e99-a67e-9e7823666b7d.jpg",
         body=pants_body("A diagonal thorn motif cuts across the legs, giving these drawstring pants Bravik’s signature gothic edge.",
                         "Pair the bold graphic with a simple tee or a dark training layer for a look built around the artwork.",
                         "Diagonal thorn artwork")),
]

# ---------------------------------------------------------------- shorts
SHORTS_FOOT = (
    "<p>Refer to the shorts size chart before choosing your size. Measurements are in centimeters.</p>"
    "<p>Explore more <a href=\"/collections/shorts\">gym shorts</a>, or complete your look with "
    "<a href=\"/collections/shirts\">gothic compression shirts</a>.</p>"
)
SHORTS_MID = "<p>Relaxed drawstring shorts with an elastic waist and side pockets. Pair them with a Bravik compression shirt for a coordinated training look.</p>"
SHORTS_PRINT = "<p>The color selection shows the shorts color followed by its print color.</p>"


def shorts_body(intro, bullet, printed=True):
    return (f"<p>{intro}</p>" + SHORTS_MID + (SHORTS_PRINT if printed else "") +
            f"<ul>\n<li>{bullet}</li>\n<li>Drawstring elastic waist</li>\n<li>Sizes S, M, L and XL</li>\n</ul>" + SHORTS_FOOT)


SHORTS = [
    dict(num="07", slug="folk-lord", name="Folk Lord",
         colors=[("Black / Pink Print", "black-pink-print"), ("Grey / Cream Print", "grey-cream-print"), ("White / Dark Navy Print", "white-navy-print")],
         body=shorts_body("Folk and Lord gothic lettering is split across the two legs.", "Gothic Folk Lord lettering")),
    dict(num="06", slug="essential", name="Essential",
         colors=[("Black", "black"), ("Grey", "grey"), ("White", "white")],
         body=shorts_body("Clean, unprinted shorts in Bravik's core colors, an easy base for any training look.", "Plain, no print", printed=False)),
    dict(num="04", slug="tribal-spine", name="Tribal Spine",
         colors=[("Black / Red Print", "black-red-print"), ("Grey / Black Print", "grey-black-print"), ("White / Blue Print", "white-blue-print")],
         body=shorts_body("Slim tribal spine graphics run down each side of the shorts.", "Tribal side-spine artwork")),
    dict(num="02", slug="ruthless", name="Ruthless",
         colors=[("Black / Red Print", "black-red-print"), ("Grey / Black Print", "grey-black-print"), ("White / Velvet Print", "white-velvet-print")],
         body=shorts_body("Spiked gothic Ruthless lettering sits on the lower leg for a sharp, aggressive finish.", "Gothic Ruthless script")),
    dict(num="01", slug="tribal-wings", name="Tribal Wings",
         colors=[("Black / Red Print", "black-red-print"), ("Grey / White Print", "grey-white-print"), ("White / Black Print", "white-black-print")],
         body=shorts_body("Mirrored tribal wing graphics sweep across both legs for a bold, symmetrical look.", "Mirrored tribal wing artwork")),
]

# ---------------------------------------------------------------- sets
# (shirt slug, shorts slug, pants slug) in store order
SET_PAIRS = [
    ("thorn-cross", "essential", "gothic-thorn"),
    ("thorn-wings", "tribal-wings", "split-thorn"),
    ("skull-web", "essential", "twin-tribal"),
    ("ravage", "folk-lord", "gothic-thorn"),
    ("divinity", "ruthless", "crimson-thorn"),
    ("ember-sigil", "essential", "thorn-script"),
    ("emerald-wings", "essential", "gothic-thorn"),
    ("twin-fang", "essential", "twin-tribal"),
    ("inferno-sigil", "essential", "split-thorn"),
    ("thorn-crest", "tribal-spine", "diagonal-thorn"),
    ("bloodwing", "tribal-wings", "crimson-thorn"),
]


def build_shirt(s):
    num, sl, name, colors, sleeves, extra, views, model, vimap, intro = s
    pre = f"bravik-shirt-{num}-"
    images = [pre + "front-back.png"] + [pre + e + "-front-back.png" for e in extra]
    for v in views:
        images += [f"{pre}front-{v}.png", f"{pre}back-{v}.png"] + ([f"{pre}model-back-{v}.png"] if model else [])
    images.append(SHIRT_CHART)
    vi = {}
    for key, v in vimap.items():
        c, sv = key.split("|")
        vi[f"{c}|{LS if sv == 'LS' else SS}"] = f"{pre}front-{v}.png"
    printed = " / " in colors[0]
    return dict(handle=f"bravik-shirt-{num}-{sl}", title=f"Compression Shirt | {name}", type="Shirts", design=name, slug=sl,
                options=[["Color", colors], ["Sleeve", sleeves], ["Size", SHIRT_SIZES]],
                price=SHIRT_PRICE[0], compare=SHIRT_PRICE[1], images=images, vi=vi,
                body=f"<p>{intro}</p>" + SHIRT_FOOT.format(printnote=SHIRT_PRINTNOTE if printed else ""))


def build_pants(p):
    if "images" in p:
        images, vi = list(p["images"]), dict(p["vi"])
    else:
        n, order = p["views"]
        images = [f"bravik-pants-{n}-view-{v}.png" for v in order]
        vimap = p.get("vimap") or {c: 1 + 2 * i for i, c in enumerate(PANT_COLORS6)}
        vi = {c: f"bravik-pants-{n}-view-{v}.png" for c, v in vimap.items()}
    images.append(p["chart"])
    return dict(handle=f"bravik-pants-{p['num']}-{p['slug']}", title=f"Oversized Pants | {p['name']}", type="Pants",
                design=p["name"], slug=p["slug"], options=[["Color", p["colors"]], ["Size", PANTS_SIZES]],
                price=PANTS_PRICE[0], compare=PANTS_PRICE[1], images=images, vi=vi, body=p["body"])


def build_shorts(s):
    pre = f"bravik-shorts-{s['num']}-"
    images = [pre + f + ".png" for _, f in s["colors"]] + [SHORTS_CHART]
    return dict(handle=f"bravik-shorts-{s['num']}-{s['slug']}", title=f"Shorts | {s['name']}", type="Shorts",
                design=s["name"], slug=s["slug"], options=[["Color", [c for c, _ in s["colors"]]], ["Size", SHORTS_SIZES]],
                price=SHORTS_PRICE[0], compare=SHORTS_PRICE[1], images=images,
                vi={c: pre + f + ".png" for c, f in s["colors"]}, body=s["body"])


def artwork(p):
    """What a piece looks like: the first paragraph of its own description."""
    return p["body"].split("<p>", 1)[1].split("</p>", 1)[0]


def set_handle(shirt, bottom, sleeve):
    return f"set-{shirt['slug']}-{'long-sleeve-' if sleeve == LS else ''}shirt-{bottom['slug']}-{bottom['type'].lower()}"


def pairings(sets, products):
    """The matched designs of a set collection, each described by its own artwork (long and short sleeve share a line)."""
    by_handle = {p["handle"]: p for p in products}
    rows = []
    for s in sets:
        if s["sleeve"] != LS:
            continue
        shirt, bottom = by_handle[s["shirt"]], by_handle[s["bottom"]]
        kind = "oversized pants" if s["kind"] == "Pants" else "gym shorts"
        rows.append(f"<h3>{shirt['design']} shirt + {bottom['design']} {s['kind'].lower()}</h3>"
                    f"<p>{artwork(shirt)} {artwork(bottom)}</p>"
                    f"<p>See the {shirt['design']} and {bottom['design']} {kind} set with "
                    f"<a href=\"/products/{set_handle(shirt, bottom, LS)}\">long sleeves</a> or "
                    f"<a href=\"/products/{set_handle(shirt, bottom, SS)}\">short sleeves</a>.</p>")
    return "\n".join(rows)


def build_set(shirt, bottom, sleeve):
    is_pants = bottom["type"] == "Pants"
    kind = "Pants" if is_pants else "Shorts"
    long_ = sleeve == LS
    sleeve_word = "Long Sleeve" if long_ else "Short Sleeve"
    handle = set_handle(shirt, bottom, sleeve)
    under = lambda s: s.replace("-", "_")
    mock = f"set_{'ls_' if long_ else ''}{under(shirt['slug'])}_{under(bottom['slug'])}_{kind.lower()}.png"
    shirt_colors = shirt["options"][0][1]
    bottom_colors = bottom["options"][0][1]
    shirt_imgs = [shirt["vi"][f"{c}|{sleeve}"] for c in shirt_colors]
    bottom_imgs = [bottom["vi"][c] for c in bottom_colors]
    sizes = SHIRT_SIZES if is_pants else SHORTS_SIZES
    size_text = "S, M, L, XL and 2XL" if is_pants else "S, M, L and XL"
    bottom_label = f"{bottom['design']} oversized pants" if is_pants else f"{bottom['design']} gym shorts"
    bottom_li = f"{bottom['design']} oversized drawstring pants" if is_pants else f"{bottom['design']} drawstring shorts"
    body = (
        f"<p>The {shirt['design']} {sleeve_word.lower()} compression shirt with {bottom_label}, matched as one gothic gym wear set.</p>"
        f"<h3>The shirt</h3><p>{artwork(shirt)} This set has the {'long' if long_ else 'short'} sleeve version, in {listed(shirt_colors)}.</p>"
        f"<h3>The {kind.lower()}</h3><p>{artwork(bottom)} Available in {listed(bottom_colors)}.</p>"
        f"<p>Choose the color of each piece using the options above. Buy the set and save $3 compared with buying the shirt and {kind.lower()} separately.</p>"
        f"<ul>\n<li>{shirt['design']} compression shirt with {'long' if long_ else 'short'} sleeves</li>\n<li>{bottom_li}</li>\n"
        f"<li>Sizes {size_text}; the selected size applies to both pieces</li>\n</ul>"
        "<p>Compare both size charts before ordering. Measurements are in centimeters.</p>"
        f"<p>Explore the individual <a href=\"/products/{shirt['handle']}\">{shirt['design']} compression shirt</a> and "
        f"<a href=\"/products/{bottom['handle']}\">{bottom_label}</a>, see this set with "
        f"<a href=\"/products/{set_handle(shirt, bottom, SS if long_ else LS)}\">{'short' if long_ else 'long'} sleeves</a>, or browse all "
        "<a href=\"/collections/sets\">matching gym wear sets</a>.</p>"
    )
    chart = SET_PANTS_CHART if is_pants else SHORTS_CHART
    vi = {}
    for c, img in zip(shirt_colors, shirt_imgs):
        vi["Shirt Color:" + c] = img
    for c, img in zip(bottom_colors, bottom_imgs):
        vi[f"{kind} Color:" + c] = img
    return dict(handle=handle, title=f"Set | {shirt['design']} {sleeve_word} Shirt + {bottom['design']} {kind}", type="Sets",
                group="shirt-sets" if is_pants else "shorts-sets", design=shirt["design"], kind=kind, shirt=shirt["handle"], bottom=bottom["handle"], sleeve=sleeve,
                options=[["Shirt Color", shirt_colors], [f"{kind} Color", bottom_colors], ["Size", sizes]],
                price=SET_PRICE[0], compare=SET_PRICE[1],
                images=[mock] + shirt_imgs + bottom_imgs + [SHIRT_CHART, chart], vi=vi, body=body)


# Longer copy shown under the products on /collections/sets/
SETS_MORE = """<h2>Which set is right for you?</h2>
<h3>Tracksuits</h3>
<p>An oversized zip up hoodie in heavyweight 380 GSM cotton with matching oversized pants. 15 designs, sizes S to 3XL. See the <a href="/collections/tracksuits">gothic tracksuits</a>.</p>
<h3>Shirt sets</h3>
<p>A close-fitting compression shirt, long or short sleeve, with oversized drawstring pants. 11 shirt designs, sizes S to 2XL. See the <a href="/collections/shirt-sets">shirt and pants sets</a>.</p>
<h3>Shorts sets</h3>
<p>The same compression shirts with relaxed drawstring gym shorts that have side pockets. Sizes S to XL. See the <a href="/collections/shorts-sets">shirt and shorts sets</a>.</p>
<h2>Choosing one size for two pieces</h2>
<p>A set comes in one size for both pieces. Compression shirts fit close and the pants, shorts and hoodies are relaxed, so check the size chart of each piece on the product page. If you need two different sizes, order the pieces separately.</p>"""


# Longer copy shown under the products on /collections/shirts/
SHIRTS_HEADING = "Gothic Compression Shirts"
SHIRTS_MORE = """
<h2>Find your design</h2>
<p>Every shirt carries artwork on the chest and the back, so the design doesn’t stop when you turn around.</p>
<ul>
<li><b>Thorns:</b> <a href="/products/bravik-shirt-01-thorn-crest">Thorn Crest</a> sets a sharp crest on the chest and a long motif down the back. <a href="/products/bravik-shirt-12-thorn-cross">Thorn Cross</a> is the sparser, more angular take.</li>
<li><b>Wings:</b> <a href="/products/bravik-shirt-05-bloodwing">Bloodwing</a> pairs a curved winged emblem with a spine motif. <a href="/products/bravik-shirt-11-thorn-wings">Thorn Wings</a> spreads layered points across the chest, and <a href="/products/bravik-shirt-04-emerald-wings">Emerald Wings</a> does it in green.</li>
<li><b>Tribal:</b> <a href="/products/bravik-shirt-03-twin-fang">Twin Fang</a> frames the chest with twin points and puts a layered tribal crest on the back.</li>
<li><b>Skull:</b> <a href="/products/bravik-shirt-10-skull-web">Skull Web</a> matches a skull on the chest with a web-like skeletal back.</li>
<li><b>Sigils:</b> <a href="/products/bravik-shirt-02-inferno-sigil">Inferno Sigil</a> comes with orange or purple prints. <a href="/products/bravik-shirt-06-ember-sigil">Ember Sigil</a> burns orange over thorn artwork.</li>
<li><b>Gothic lettering:</b> <a href="/products/bravik-shirt-08-divinity">Divinity</a> and <a href="/products/bravik-shirt-09-ravage">Ravage</a> put red spiked lettering across the chest.</li>
</ul>
<h2>Made for training</h2>
<p>The shirts have a close, 4-way compression fit, a crew neck, reinforced flatlock seams and moisture-wicking fabric. Wear one on its own, or as a base layer under a hoodie or an oversized tee.</p>
<h2>Compression shirt size chart</h2>
<p>Go by your chest. Measure around the fullest part with the tape level and your arms relaxed, then pick the size closest to your number. The chest sizes are body measurements, not the width of the shirt.</p>
<table>
<thead><tr><th scope="col">Size</th><th scope="col">Shirt length</th><th scope="col">Your chest</th></tr></thead>
<tbody>
<tr><th scope="row">S</th><td>64 cm / 25.2 in</td><td>88 cm / 34.6 in</td></tr>
<tr><th scope="row">M</th><td>66 cm / 26.0 in</td><td>92 cm / 36.2 in</td></tr>
<tr><th scope="row">L</th><td>68 cm / 26.8 in</td><td>96 cm / 37.8 in</td></tr>
<tr><th scope="row">XL</th><td>70 cm / 27.6 in</td><td>100 cm / 39.4 in</td></tr>
<tr><th scope="row">2XL</th><td>72 cm / 28.3 in</td><td>104 cm / 40.9 in</td></tr>
</tbody>
</table>
<p>Between two sizes? Take the smaller one for a tighter fit, or the larger one for more room. For example, a 94 cm chest sits between M and L.</p>
<h2>Questions</h2>
<h3>Do the shirts come in long sleeve?</h3>
<p>Yes. Every design comes in short and long sleeve. Pick the sleeve on the product page.</p>
<h3>Which colors can I get?</h3>
<p>Every design comes in black and grey, and all except Skull Web and Ember Sigil also come in white. Thorn Crest, Bloodwing, Twin Fang and Inferno Sigil also give you a choice of print color.</p>
<h3>What goes with a gothic compression shirt?</h3>
<p>Go oversized on the bottom with <a href="/collections/pants">gothic gym pants</a>, or keep it light with <a href="/collections/shorts">gym shorts</a>. A <a href="/collections/sets">matching set</a> costs less than buying the two pieces separately.</p>
""".strip()


# ---------------------------------------------------------------- hoodies
HOODIE_PRICE = "49.70"
HOODIE_CHART = "bravik-hoodies-size-chart.png"
HOODIE_COLORS = ["Black", "Navy", "White", "Light Grey", "Charcoal Grey"]
# size: length, chest laid flat (cm), height (cm), weight (kg)
HOODIE_SIZES = {"S": (67, 57, "150–160", "45–50"), "M": (69, 59, "160–167", "50–60"), "L": (71, 61, "167–175", "60–75"),
                "XL": (73, 63, "175–180", "75–85"), "2XL": (75, 65, "180–185", "85–95"), "3XL": (77, 67, "185–190", "95–105")}


def hoodie_files(pattern, names=("Black", "Navy", "White", "LightGrey", "Charcoal"), skip=()):
    """color -> mockup in ../Hoodie. Colors in `skip` have no mockup, so they are not sold."""
    return {c: pattern.format(n) for c, n in zip(HOODIE_COLORS, names) if c not in skip}


def tribal_files(name):
    return hoodie_files(f"Bravik_Tribal_{name}_Set/Bravik_Tribal_{name}/Hoodie mockups/Bravik_Tribal_{name}_{{}}.png")


# In the order shown on the page. `files`: one print; `prints`: a choice of print colors.
HOODIES = [
    dict(num="14", slug="fallen-angel", name="Fallen Angel", files=hoodie_files("Fallen Angel/Bravik_Fallen_Angel_Mockup_{}.png"),
         intro="Fallen Angel is an oversized zip up hoodie with feathered angel wings on the chest and a winged sword down the back.",
         more="A sword with its own pair of wings runs down each sleeve. The print is pale silver on black, navy and charcoal grey, and dark slate on white and light grey.",
         bullet="Angel wing and sword artwork on the chest, back and both sleeves"),
    dict(num="08", slug="chrome-tribal", name="Chrome Tribal", files=hoodie_files("8/Bravik_Chrome_Tribal_Mockup_{}.png", skip=("Light Grey",)),
         intro="Chrome Tribal is an oversized Y2K zip up hoodie with liquid-metal tribal artwork across the chest and shoulders.",
         more="Black and chrome-look highlights give the print depth, and matching tribal shards run down both sleeves.",
         bullet="Chrome-look tribal artwork on the chest, back and both sleeves"),
    dict(num="04", slug="winged-cross", name="Winged Cross", files=hoodie_files("4/{}.png", "12543"),
         intro="Winged Cross is an oversized gothic zip up hoodie with a large thorned cross and bat-like wings across the back.",
         more="The front stays quiet, with one small winged emblem on the chest, while thorned crosses climb both sleeves in metallic grey.",
         bullet="Large cross and wings on the back, small chest emblem, thorned crosses on both sleeves"),
    dict(num="07", slug="demon-skull", name="Demon Skull",
         prints={"Pink": hoodie_files("7/Bravik_Gothic_Fuchsia_Mockup_{}.png"), "Gold": hoodie_files("7/Bravik_Gothic_Gold_Mockup_{}.png")},
         intro="Demon Skull is an oversized graphic zip up hoodie with a horned skull on the back and twin snakes on the chest.",
         more="Horned skulls with long spines run down both sleeves. Choose the print in hot pink or burning gold.",
         bullet="Horned skull back print, twin snakes on the chest, skulls and spines on both sleeves"),
    dict(num="06", slug="vampire-heart", name="Vampire Heart", files=hoodie_files("6/Bravik_Vampire_Mockup_{}.png"),
         intro="Vampire Heart is an oversized goth zip up hoodie with purple bat wings on the chest and a thorned heart on the back.",
         more="Heart-topped thorn stems wind down both sleeves in the same deep purple.",
         bullet="Purple bat wings, thorned heart and thorn-stem sleeves"),
    dict(num="01", slug="crimson-wings", name="Crimson Wings", files=hoodie_files("1/{}.png", "12543"),
         intro="Crimson Wings is an oversized tribal zip up hoodie with sharp red wings on the chest and a long winged spine on the back.",
         more="The red fades darker as it travels through the print, and slim barbed lines trace both sleeves.",
         bullet="Red tribal wings on the chest, winged spine on the back, barbed sleeve prints"),
    dict(num="02", slug="raven-wings", name="Raven Wings",
         prints={"Teal": hoodie_files("2/{}.png", "12543"), "Blue": hoodie_files("2/{}.png", ("6", "9", "88", "67", "56"))},
         intro="Raven Wings is an oversized zip up hoodie with a spread-winged tribal raven on the back and flame-like wings on the chest.",
         more="Matching tribal flames run down both sleeves. Choose the print in teal or blue. On black and navy, the blue print is the subtler of the two.",
         bullet="Large tribal wing back print, chest wings and flame sleeves"),
    dict(num="11", slug="phoenix-flame", name="Phoenix Flame", files=tribal_files("Phoenix"),
         intro="Phoenix Flame is an oversized graphic zip up hoodie with a rising tribal phoenix that burns from orange to pink.",
         more="Fanned feathers cover the chest and back, with a flame and feather motif on each sleeve.",
         bullet="Orange-to-pink phoenix artwork on the chest, back and both sleeves"),
    dict(num="09", slug="red-tribal", name="Red Tribal", files=hoodie_files("9 Crimson/Bravik_Red_Tribal_Crimson_Mockup_{}.png", skip=("Black",)),
         intro="Red Tribal is an oversized Y2K zip up hoodie with crimson red tribal linework across the chest and down the full back.",
         more="The same sharp curves run down both sleeves, so the design holds together from every angle.",
         bullet="Crimson red tribal artwork on the chest, back and both sleeves"),
    dict(num="03", slug="tribal-crest", name="Tribal Crest", files=hoodie_files("3/{}.png", "12543"),
         intro="Tribal Crest is an oversized zip up hoodie with a wide, spiked tribal crest on the back and a small matching crest on the chest.",
         more="Barbed tribal bands wrap both sleeves. The print is off-white on black, navy and charcoal grey, and black on white and light grey.",
         bullet="Large back crest, small chest crest and barbed sleeve prints"),
    dict(num="05", slug="blood-thorn", name="Blood Thorn", files=hoodie_files("5/Bravik_Mockup_{}.png"),
         intro="Blood Thorn is an oversized gothic zip up hoodie with blood-red thorns fanned across the chest and a thorned crest on the back.",
         more="Broken thorn stems run down both sleeves in the same deep red.",
         bullet="Blood-red thorn artwork on the chest, back and both sleeves"),
    dict(num="15", slug="hellbeast", name="Hellbeast", files=hoodie_files("Hell Beast/Hoodie mockups/Bravik_Hellbeast_{}.png"),
         intro="Hellbeast is an oversized graphic zip up hoodie with a horned beast mask on the back, burning from orange to red.",
         more="Curved flames fan out from the zip across the chest, and thorned fire climbs both sleeves.",
         bullet="Horned beast back print, flame chest artwork and fire sleeves"),
    dict(num="12", slug="trident", name="Trident", files=tribal_files("Trident"),
         intro="Trident is an oversized zip up hoodie with a barbed tribal trident down the back, fading from bright to deep blue.",
         more="Long blue prongs fan across the chest and a smaller trident runs down each sleeve.",
         bullet="Blue trident artwork on the back and both sleeves, fanned prongs on the chest"),
    dict(num="10", slug="beast-claw", name="Beast Claw", files=tribal_files("Claw_Rip"),
         intro="Beast Claw is an oversized graphic zip up hoodie with green claw marks slashed across the chest, back and sleeves.",
         more="The print glows bright green on black, navy and charcoal grey, and turns a deeper green on white and light grey.",
         bullet="Green claw mark artwork on the chest, back and both sleeves"),
    dict(num="13", slug="burning-spine", name="Burning Spine", files=tribal_files("Warpath"),
         intro="Burning Spine is an oversized zip up hoodie with barbed, rib-like tribal lines tapering down the back from orange to red.",
         more="The same burning ribs open out from the zip across the chest and run down both sleeves.",
         bullet="Orange-to-red spine and rib artwork on the chest, back and both sleeves"),
]


def hoodie_prints(h):
    return list(h["prints"].items()) if "prints" in h else [(None, h["files"])]


def hoodie_photo(h, color, prt=None):
    parts = ["bravik", "hoodie", h["num"], h["slug"], slug(color)] + ([slug(prt), "print"] if prt else [])
    return "-".join(parts) + ".png"


def inches(cm):
    return f"{cm / 2.54:.1f}"


HOODIE_TABLE = (
    "<table>\n<thead><tr><th scope=\"col\">Size</th><th scope=\"col\">Length</th><th scope=\"col\">Chest (flat)</th>"
    "<th scope=\"col\">Your height</th><th scope=\"col\">Your weight</th></tr></thead>\n<tbody>\n"
    + "".join(f"<tr><th scope=\"row\">{s}</th><td>{l} cm / {inches(l)} in</td><td>{c} cm / {inches(c)} in</td><td>{h} cm</td><td>{w} kg</td></tr>\n"
              for s, (l, c, h, w) in HOODIE_SIZES.items()) + "</tbody>\n</table>")


def listed(words):
    return ", ".join(words[:-1]) + " and " + words[-1]


def build_hoodie(h):
    colors, images, vi = [], [], {}
    for prt, files in hoodie_prints(h):
        for color in files:
            choice = f"{color} / {prt} Print" if prt else color
            colors.append(choice)
            vi[choice] = hoodie_photo(h, color, prt)
            images.append(vi[choice])
    images.append(HOODIE_CHART)
    shades = [c.lower() for c in hoodie_prints(h)[0][1]]
    choose = f", each with a choice of {' or '.join(p.lower() for p in h['prints'])} print" if "prints" in h else ""
    body = (
        f"<p>{h['intro']}</p><p>{h['more']}</p>"
        "<ul>\n<li>Heavyweight 380 GSM cotton</li>\n<li>Oversized unisex cut with dropped shoulders</li>\n"
        "<li>Full-length zip, hood and front pockets</li>\n<li>Ribbed cuffs and hem</li>\n"
        f"<li>{h['bullet']}</li>\n<li>Colors: {listed(shades)}{choose}</li>\n<li>Sizes S, M, L, XL, 2XL and 3XL</li>\n</ul>"
        "<h3>Fit and sizing</h3><p>The cut is already oversized, so take the size that matches your height and weight for the intended loose fit. "
        "Go one size down for a neater fit. Chest is measured flat, from armpit to armpit.</p>"
        f"{HOODIE_TABLE}"
        "<h3>How to wear it</h3><p>Zip it over a compression shirt on the way to the gym, or leave it open over a tee. "
        "To look after the print, wash it inside out in cold water and hang it to dry.</p>"
        "<p>Explore more <a href=\"/collections/hoodies\">oversized zip up hoodies</a>, or build the full look with "
        "<a href=\"/collections/pants\">oversized gym pants</a> and <a href=\"/collections/shirts\">gothic compression shirts</a>.</p>")
    return dict(handle=f"bravik-hoodie-{h['num']}-{h['slug']}", title=f"Zip Hoodie | {h['name']}", type="Hoodies",
                design=h["name"], slug=h["slug"], options=[["Color", colors], ["Size", list(HOODIE_SIZES)]],
                price=HOODIE_PRICE, images=images, vi=vi, body=body)


def hoodie_link(s):
    h = next(h for h in HOODIES if h["slug"] == s)
    return f'<a href="/products/bravik-hoodie-{h["num"]}-{s}">{h["name"]}</a>'


# Longer copy shown under the products on /collections/hoodies/
HOODIES_MORE = f"""
<h2>Find your design</h2>
<p>Every hoodie is printed on the chest, the back and both sleeves.</p>
<ul>
<li><b>Wings:</b> {hoodie_link("fallen-angel")} has feathered angel wings and a sword. {hoodie_link("crimson-wings")} is sharp and red, and {hoodie_link("raven-wings")} comes in teal or blue.</li>
<li><b>Gothic:</b> {hoodie_link("winged-cross")} puts a thorned cross on the back. {hoodie_link("vampire-heart")} pairs bat wings with a heart, and {hoodie_link("blood-thorn")} is all red thorns.</li>
<li><b>Y2K tribal:</b> {hoodie_link("chrome-tribal")} looks like liquid metal. {hoodie_link("red-tribal")} is crimson red linework, and {hoodie_link("tribal-crest")} keeps the front small and the back wide.</li>
<li><b>Skulls and beasts:</b> {hoodie_link("demon-skull")} comes in pink or gold. {hoodie_link("hellbeast")} burns orange, and {hoodie_link("beast-claw")} leaves green claw marks.</li>
<li><b>Fire and water:</b> {hoodie_link("phoenix-flame")}, {hoodie_link("burning-spine")} and {hoodie_link("trident")}.</li>
</ul>
<h2>Heavyweight and oversized</h2>
<p>The hoodies are made from heavyweight 380 GSM cotton with a full-length zip, a hood, front pockets and ribbed cuffs and hem. The cut is unisex and oversized, with dropped shoulders.</p>
<h2>Hoodie size chart</h2>
<p>Match your height and weight to a size. The length and chest are measurements of the hoodie itself, and the chest is measured flat, from armpit to armpit.</p>
{HOODIE_TABLE}
<h2>Questions</h2>
<h3>Should I size down?</h3>
<p>No, not for the look in the photos. The cut is already oversized, so take your size from the chart. Go one size down only if you want a neater fit.</p>
<h3>Are the hoodies unisex?</h3>
<p>Yes. Every design has the same unisex cut, in sizes S to 3XL.</p>
<h3>Which colors can I get?</h3>
<p>Black, navy, white, light grey and charcoal grey. Two designs come in four of the five: Chrome Tribal has no light grey and Red Tribal has no black.</p>
<h3>What goes with an oversized zip up hoodie?</h3>
<p>Wear it over a <a href="/collections/shirts">gothic compression shirt</a>, with <a href="/collections/pants">oversized gym pants</a> or <a href="/collections/shorts">gym shorts</a>.</p>
""".strip()


# ---------------------------------------------------------------- tracksuits
TRACKSUIT_PRICE = "75.30"
# (hoodie slug, pants slug, color of both pieces in the mockup)
TRACKSUITS = [
    ("crimson-wings", "crimson-thorn", "Black"),
    ("fallen-angel", "twin-tribal", "Black"),
    ("raven-wings", "twin-tribal", "Black"),
    ("tribal-crest", "diagonal-thorn", "Black"),
    ("chrome-tribal", "split-thorn", "Black"),
    ("red-tribal", "crimson-thorn", "White"),
    ("demon-skull", "diagonal-thorn", "Black"),
    ("vampire-heart", "gothic-thorn", "Black"),
    ("blood-thorn", "crimson-thorn", "Black"),
    ("winged-cross", "gothic-thorn", "Black"),
    ("phoenix-flame", "thorn-script", "Black"),
    ("hellbeast", "thorn-script", "Black"),
    ("beast-claw", "split-thorn", "Black"),
    ("trident", "twin-tribal", "Black"),
    ("burning-spine", "split-thorn", "Black"),
]


def tracksuit_mock(hoodie_slug, pants_slug, prt=None):
    return "_".join(["tracksuit", hoodie_slug, pants_slug] + ([prt.lower(), "print"] if prt else [])).replace("-", "_") + ".png"


def build_tracksuit(h, hoodie, pants, shown):
    """One hoodie design with one pants design. The colors of the mockup come first, so the page opens on them."""
    first = lambda colors: sorted(colors, key=lambda c: c.split(" / ")[0] != shown)
    hoodie_colors, pants_colors = first(hoodie["options"][0][1]), first(pants["options"][0][1])
    mocks = [tracksuit_mock(h["slug"], pants["slug"], prt) for prt, _ in hoodie_prints(h)]
    vi = {"Hoodie Color:" + c: hoodie["vi"][c] for c in hoodie_colors}
    vi.update({"Pants Color:" + c: pants["vi"][c] for c in pants_colors})
    body = (
        f"<p>The {h['name']} tracksuit pairs the {h['name']} oversized zip up hoodie with {pants['design']} oversized pants. "
        "Choose the color of each piece using the options above.</p>"
        f"<p>{h['more']}</p>"
        f"<ul>\n<li>Two pieces: zip up hoodie and drawstring pants</li>\n<li>Hoodie in heavyweight 380 GSM cotton, oversized unisex cut</li>\n"
        f"<li>{h['bullet']}</li>\n<li>{pants['design']} artwork on the legs of the pants</li>\n"
        "<li>Sizes S, M, L, XL, 2XL and 3XL; the selected size applies to both pieces</li>\n</ul>"
        "<h3>Hoodie sizing</h3><p>The hoodie is already oversized, so take the size that matches your height and weight. "
        "Chest is measured flat, from armpit to armpit. The pants have their own chart in the size guide, so check both before ordering.</p>"
        f"{HOODIE_TABLE}"
        f"<p>Explore the individual <a href=\"/products/{hoodie['handle']}\">{h['name']} hoodie</a> and "
        f"<a href=\"/products/{pants['handle']}\">{pants['design']} pants</a>, or browse all "
        "<a href=\"/collections/tracksuits\">gothic tracksuits</a>.</p>")
    return dict(handle=f"tracksuit-{h['slug']}-hoodie-{pants['slug']}-pants", title=f"Tracksuit | {h['name']} Hoodie + {pants['design']} Pants",
                type="Sets", group="tracksuits", design=h["name"], kind="Pants", hoodie=hoodie["handle"], bottom=pants["handle"],
                options=[["Hoodie Color", hoodie_colors], ["Pants Color", pants_colors], ["Size", list(HOODIE_SIZES)]],
                price=TRACKSUIT_PRICE,
                images=mocks + [hoodie["vi"][c] for c in hoodie_colors] + [pants["vi"][c] for c in pants_colors] + [HOODIE_CHART, SET_PANTS_CHART],
                vi=vi, body=body)


def main():
    shirts = {s[1]: build_shirt(s) for s in SHIRTS}
    pants = {p["slug"]: build_pants(p) for p in PANTS}
    shorts = {s["slug"]: build_shorts(s) for s in SHORTS}

    sets = []
    for sleeve in (LS, SS):
        for sh, so, pa in SET_PAIRS:
            sets.append(build_set(shirts[sh], shorts[so], sleeve))
            sets.append(build_set(shirts[sh], pants[pa], sleeve))

    singles = list(shorts.values()) + [pants["gothic-thorn"]] + list(shirts.values()) + \
        [pants[k] for k in ["thorn-script", "crimson-thorn", "split-thorn", "twin-tribal", "diagonal-thorn"]]
    products = sets + singles  # same order as the Shopify store feed
    assert len(products) == 66, len(products)
    products += [build_hoodie(h) for h in HOODIES]  # after those 66: the numbers below count positions
    by_slug = {h["slug"]: h for h in HOODIES}
    products += [build_tracksuit(by_slug[h], build_hoodie(by_slug[h]), pants[pa], shown) for h, pa, shown in TRACKSUITS]
    H = [p["handle"] for p in products]

    def idx(lst):
        return [H[i] for i in lst]

    def hoodies(*slugs):
        return [p["handle"] for s in slugs for p in products if p["type"] == "Hoodies" and p["slug"] == s]

    def set_group(*groups):
        """Tracksuits in their own order; the older sets with the newest shirt design first, as in the Shopify store."""
        return [p["handle"] for g in groups for p in (products if g == "tracksuits" else products[::-1]) if p.get("group") == g]

    collections = [
        dict(handle="shirts", title="Compression Shirts", products=idx([56, 54, 55, 57, 59, 53, 52, 60, 50, 51, 58]),
             heading=SHIRTS_HEADING, more=SHIRTS_MORE,
             description="<p>Gothic compression shirts for the gym, with thorn, skull, tribal and lettering artwork. 11 designs, short or long sleeve, sizes S to 2XL.</p><p>Each design is printed front and back. Pick your artwork, then your shirt and print color.</p><p>Build the full look with <a href=\"/collections/pants\">oversized gym pants</a>, <a href=\"/collections/shorts\">gym shorts</a> or <a href=\"/collections/sets\">matching gym wear sets</a>.</p>"),
        dict(handle="pants", title="Oversized Pants", products=idx([62, 65, 49, 63, 61, 64]),
             description="<p>Discover BRAVIK oversized pants with diagonal thorn, mirrored tribal and gothic script graphics. Drawstring waists and bold leg artwork bring the collection’s dark visual style into your gym wear and everyday wardrobe.</p><p>Choose your design, compare the available colors and find your size from S to 3XL. Check the product’s measurement chart before ordering.</p><p>Pair your pants with <a href=\"/collections/shirts\">gothic compression shirts</a>, or explore <a href=\"/collections/sets\">coordinated shirt and pants sets</a>.</p>"),
        dict(handle="shorts", title="Gym Shorts", products=idx([45, 44, 47, 46, 48]),
             description="<p>Explore BRAVIK gym shorts with tribal wings, spine graphics and gothic lettering, alongside plain Essential styles. Each design has a relaxed silhouette, a drawstring elastic waist and side pockets.</p><p>Choose your shorts and print colors, then compare the measurements in the size guide. Available sizes run from S to XL.</p><p>Complete your look with <a href=\"/collections/shirts\">compression shirts</a> or explore <a href=\"/collections/sets\">matching shirt and shorts sets</a>.</p>"),
        dict(handle="sets", title="Matching Gym Wear Sets", products=set_group("tracksuits", "shirt-sets", "shorts-sets"),
             description="<p>Build a coordinated look with BRAVIK matching gym wear sets. Pick a tracksuit, a shirt set or a shorts set, then choose the color of each piece.</p><p>Each set uses the same selected size for both pieces, so compare both size charts before ordering. Tracksuits run from S to 3XL, shirt sets from S to 2XL and shorts sets from S to XL.</p><p>Prefer separate pieces? Explore <a href=\"/collections/shirts\">compression shirts</a>, <a href=\"/collections/hoodies\">zip up hoodies</a>, <a href=\"/collections/pants\">oversized gym pants</a> and <a href=\"/collections/shorts\">gym shorts</a>.</p>"),
        dict(handle="shorts-sets", title="Shorts Sets", parent="sets", products=set_group("shorts-sets"), heading="Compression Shirt and Shorts Sets",
             description="<p>Gothic compression shirt and gym shorts sets. Choose short or long sleeves, then the color of each piece.</p><p>The selected size applies to both pieces, from S to XL. Compare both size charts before ordering.</p><p>Want more coverage? See the <a href=\"/collections/shirt-sets\">shirt and pants sets</a> or the <a href=\"/collections/tracksuits\">tracksuits</a>.</p>"),
        dict(handle="shirt-sets", title="Shirt Sets", parent="sets", products=set_group("shirt-sets"), heading="Compression Shirt and Pants Sets",
             description="<p>Gothic compression shirts matched with oversized gym pants. Choose short or long sleeves, then the color of each piece.</p><p>The selected size applies to both pieces, from S to 2XL. Compare both size charts before ordering.</p><p>Prefer a hoodie? See the <a href=\"/collections/tracksuits\">tracksuits</a>. For something lighter, see the <a href=\"/collections/shorts-sets\">shorts sets</a>.</p>"),
        dict(handle="tracksuits", title="Tracksuits", parent="sets", products=set_group("tracksuits"), heading="Gothic Tracksuits",
             description="<p>Gothic and Y2K tribal tracksuits: an oversized zip up hoodie in heavyweight 380 GSM cotton with matching oversized pants. 15 designs, sizes S to 3XL.</p><p>Choose the color of each piece. The selected size applies to both, and each product page has both size charts.</p><p>Prefer separate pieces? Explore <a href=\"/collections/hoodies\">oversized zip up hoodies</a> and <a href=\"/collections/pants\">oversized gym pants</a>.</p>"),
        dict(handle="thorn-series", title="Thorn Series",
             products=idx([51, 60, 21, 39, 50, 49, 1, 3, 9, 7, 13, 11, 17, 19, 23, 25, 31, 35, 33, 29, 41, 43, 61, 62, 63, 65]) + hoodies("blood-thorn", "winged-cross"),
             description="<p>Explore BRAVIK’s thorn graphics, from sharp chest crests to sweeping leg artwork. The Thorn Series brings related gothic designs together across compression shirts, oversized pants and coordinated sets.</p><p>Compare each piece’s images, color options and size guide. Discover more <a href=\"/collections/shirts\">compression shirts</a>, <a href=\"/collections/pants\">oversized pants</a> and <a href=\"/collections/sets\">matching gym wear sets</a>.</p>"),
        dict(handle="tribal-series", title="Tribal Series",
             products=idx([60, 18, 2, 5, 20, 15, 24, 27, 37, 40, 42, 46, 48, 58, 64]) + hoodies("chrome-tribal", "red-tribal", "tribal-crest", "crimson-wings", "raven-wings", "phoenix-flame", "trident", "burning-spine"),
             description="<p>Discover mirrored wings, pointed crests and spine artwork in BRAVIK’s Tribal Series. Explore related graphic designs across compression shirts, oversized pants and gym shorts.</p><p>Choose the artwork and colors that suit your style, and use each product’s measurement chart to select your size. Browse all <a href=\"/collections/shirts\">compression shirts</a>, <a href=\"/collections/pants\">oversized pants</a> and <a href=\"/collections/shorts\">gym shorts</a>.</p>"),
        dict(handle="gothic-lettering", title="Gothic Lettering",
             products=idx([54, 8, 9, 7, 6, 28, 31, 30, 29, 44, 47, 53]),
             description="<p>Spiked lettering defines this BRAVIK gym wear collection. Explore designs including Divinity, Ravage, Ruthless and Folk Lord across compression shirts, shorts and coordinated sets.</p><p>View the artwork and available colors on each product page. Browse the wider collections of <a href=\"/collections/shirts\">gothic compression shirts</a>, <a href=\"/collections/shorts\">gym shorts</a> and <a href=\"/collections/sets\">matching sets</a>.</p>"),
        dict(handle="no-gi-mma-kit", title="No-Gi & MMA Kit",
             products=idx([51, 60, 50, 54, 44, 45, 46, 47, 48, 52, 53, 55, 56, 57, 58, 59]),
             description="<p>Explore compression shirts and shorts in BRAVIK’s No-Gi &amp; MMA Kit collection. Gothic chest, back and leg artwork brings the brand’s dark aesthetic to a coordinated training wardrobe.</p><p>Compare sleeve styles, colors and product measurements before choosing your pieces. See the full ranges of <a href=\"/collections/shirts\">compression shirts</a>, <a href=\"/collections/shorts\">gym shorts</a> and <a href=\"/collections/sets\">matching sets</a>.</p>"),
        dict(handle="hoodies", title="Oversized Hoodies", products=[f"bravik-hoodie-{h['num']}-{h['slug']}" for h in HOODIES],
             heading="Oversized Hoodies", more=HOODIES_MORE,
             description="<p>Oversized zip up hoodies in heavyweight 380 GSM cotton, with gothic and Y2K tribal graphics on the chest, back and sleeves. 15 designs, unisex, sizes S to 3XL.</p><p>Choose from black, navy, white, light grey and charcoal grey. Each product page has the full size chart.</p><p>Build the full look with <a href=\"/collections/pants\">oversized gym pants</a> or layer one over a <a href=\"/collections/shirts\">gothic compression shirt</a>.</p>"),
        dict(handle="frontpage", title="Featured Gym Wear", products=idx([65]),
             description="<p>Discover featured pieces from BRAVIK, where gothic graphics meet gym wear and everyday style.</p><p>Explore the full range of <a href=\"/collections/shirts\">compression shirts</a>, <a href=\"/collections/pants\">oversized pants</a>, <a href=\"/collections/shorts\">gym shorts</a> and <a href=\"/collections/sets\">matching sets</a>.</p>"),
    ]

    by_collection = {c["handle"]: c for c in collections}
    for name, heading in (("shirt-sets", "The shirt and pants pairings"), ("shorts-sets", "The shirt and shorts pairings")):
        by_collection[name]["more"] = f"<h2>{heading}</h2>\n" + pairings([p for p in sets if p["group"] == name], products)
    by_collection["tracksuits"]["more"] = "<h2>The tracksuit designs</h2>\n" + "\n".join(
        f"<h3>{p['design']}</h3><p>{' '.join(x.split('</p>')[0] for x in p['body'].split('<p>')[2:3])} "
        f"<a href=\"/products/{p['handle']}\">See the {p['design']} tracksuit</a>.</p>"
        for p in products if p.get("group") == "tracksuits")
    by_collection["sets"]["more"] = SETS_MORE

    images = sorted({i for p in products for i in p["images"]})
    data = dict(products=products, collections=collections)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("/* Generated by tools/build_catalog.py — do not edit by hand. */\n")
        f.write("window.BRAVIK_CATALOG = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    with open(os.path.join(ROOT, "tools", "image-list.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(images) + "\n")
    print(f"products={len(products)} variants={sum(len(p['options'][0][1]) * len(p['options'][1][1]) * (len(p['options'][2][1]) if len(p['options']) > 2 else 1) for p in products)} images={len(images)}")


if __name__ == "__main__":
    main()
