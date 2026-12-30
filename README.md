# Bravik — Gothic Athletic Wear (static site)

A GitHub Pages copy of the bravik.fit Shopify store. It has the same theme, all 81 products,
prices, color/sleeve/size options, color-to-photo switching, collections, policies, the
currency converter and delivery estimates.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | Home page (campaign banner, categories, featured pieces, campaign, mindset, reviews) |
| `collections/<handle>/` | Collection pages (generated): `all`, `shirts`, `hoodies`, `pants`, `shorts`, `sets` (with `shorts-sets`, `shirt-sets` and `tracksuits`), `thorn-series`, `tribal-series`, `gothic-lettering`, `no-gi-mma-kit` |
| `products/<handle>/` | Product pages with variant picker, gallery, size guide (generated) |
| `product.html`, `collection.html` | Forward the old `?handle=…` links; `collection.html?q=…` shows search results |
| `contact.html`, `policies/<policy>/` | Contact page and store policies (`policy.html?p=…` forwards to them) |
| `assets/js/config.js` | **Store settings: email, Instagram, announcement bar, Whop checkout** |
| `assets/js/catalog.js` | Product data (generated, don't edit by hand) |
| `assets/js/policies.js` | Policy texts |
| `assets/css/bravik.css` | Theme |
| `assets/img/` | Product and brand images (WebP) |
| `tools/build_catalog.py` | Edit products/prices here, then run it to regenerate `catalog.js` |
| `tools/build_seo.py` | Writes the product and collection pages, `sitemap.xml` + `robots.txt`, and forwards old Shopify addresses |
| `tools/build_feed.py` | Writes the Google Shopping feeds in `feeds/` (USD; one per VAT rate) and their logo-free photos. Reads delivery prices from the live store |
| `tools/import_tracksuits.py` | Makes the tracksuit mockups in `../Sets/Tracksuits` and their website photos (run after adding a line to `TRACKSUITS` in `build_catalog.py`; needs Node) |
| `tools/stamp.py` | Gives the script and style links a version so visitors get changes at once (run after changing `assets/js` or `assets/css`; `build_seo.py` runs it too) |
| `tools/make_large.py` | Makes the 2400 px photos in `assets/img/products/large/` for the product page and its full-screen viewer (run after adding a product) |
| `tools/import_hoodies.py` | Makes the hoodie photos from the mockups in `../Hoodie` (run after adding a hoodie to `build_catalog.py`) |
| `tools/fetch_images.py` | Downloads any new product images listed by the catalog |
| `404.html` | Redirects old Shopify links (`/products/x`, `/collections/x`) to the new pages |

## Preview locally

```powershell
python -m http.server 8080
```
Then open http://localhost:8080

## Checkout (Whop)

Until Whop is connected, **Check out** and **Buy it now** open a pre-filled order email to
bravik.fit@gmail.com. To connect Whop, open `assets/js/config.js`, set `whop.enabled: true`
and add either one `checkoutUrl` or per-product links in `whop.products`.

## Currency

Prices are stored in USD. Visitors see their local currency automatically, based on their
time zone or browser region and live rates from open.er-api.com. They can also pick any
currency from the selector in the header. Checkout is always charged in USD.

## Changing prices or products

Edit `tools/build_catalog.py` (prices are at the top), then run:

```powershell
python tools/build_catalog.py
python tools/fetch_images.py
python tools/build_seo.py
python tools/build_feed.py
```

`build_seo.py` writes a full page for every product and collection (title, description, product data
for Google, readable content), so **run it after every price or product change**: the prices Google
sees are in those pages. It also forwards the other old Shopify addresses and rewrites `sitemap.xml`
and `robots.txt`. Don't edit files in `products/`, `collections/`, `pages/` or `policies/` by hand.
