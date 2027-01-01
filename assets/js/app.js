/* =====================================================================
   BRAVIK storefront — static site logic (no build step, GitHub Pages ready)
   ===================================================================== */
(function () {
  "use strict";

  const CFG = window.BRAVIK_CONFIG;
  const CAT = window.BRAVIK_CATALOG;
  const PRODUCTS = CAT.products;
  const BY_HANDLE = Object.fromEntries(PRODUCTS.map((p) => [p.handle, p]));
  const COLLECTIONS = Object.fromEntries(CAT.collections.map((c) => [c.handle, c]));
  const TYPE_LABEL = { Shirts: "Compression Shirts", Hoodies: "Oversized Hoodies", Pants: "Oversized Pants", Shorts: "Shorts", Sets: "Sets" };
  const TYPE_ORDER = ["Shirts", "Hoodies", "Pants", "Shorts", "Sets"];

  // "All" collection: shirts, hoodies, pants, shorts, then sets.
  COLLECTIONS.all = {
    handle: "all",
    title: "All pieces",
    description: "<p>Every Bravik design in one place — gothic compression shirts, zip up hoodies, oversized pants, gym shorts and matching sets. Find your design, explore the colors, and make it your own.</p>",
    products: TYPE_ORDER.flatMap((t) => COLLECTIONS[t.toLowerCase()].products),
  };

  // The three kinds of sets, shown as tiles on the Sets page
  const SET_GROUPS = [
    ["shorts-sets", "Shorts Sets", "Compression shirt + shorts"],
    ["shirt-sets", "Shirt Sets", "Compression shirt + oversized pants"],
    ["tracksuits", "Tracksuits", "Zip up hoodie + oversized pants"],
  ];
  // "You may also like": the same type and, for sets, the same kind of set
  const sameKind = (a, b) => a.type === b.type && a.group === b.group;

  /* ------------------------------------------------ helpers */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const params = new URLSearchParams(location.search);
  // Set on the pages tools/build_seo.py writes (/products/…, /collections/…); those also bring their own title and description
  const HANDLE = document.body.dataset.handle || "";
  const img = (name) => "/assets/img/products/" + name.replace(/\.(png|jpe?g)$/i, "") + ".webp";
  // the same photo at 2400 px, for big and sharp screens (tools/make_large.py); size charts have none
  const largeImg = (name) => img(name).replace("/products/", "/products/large/");
  const hasLarge = (name) => !name.includes("size-chart");
  const srcset = (name) => hasLarge(name) ? `${img(name)} 1200w, ${largeImg(name)} 2400w` : `${img(name)} 1200w`;
  const url = {
    product: (h) => "/products/" + encodeURIComponent(h) + "/",
    collection: (h) => "/collections/" + encodeURIComponent(h) + "/",
  };
  // Shopify-style links inside descriptions -> static site links
  const localizeLinks = (html) =>
    html
      .replace(/href="\/products\/([^"?]+)[^"]*"/g, (_, h) => `href="${url.product(h)}"`)
      .replace(/href="\/collections\/([^"?]+)[^"]*"/g, (_, h) => `href="${url.collection(h)}"`);

  /* ------------------------------------------------ money & currency */
  const usd = (n) => "$" + Number(n).toFixed(2);
  const money = (n) => `<span data-usd="${Number(n).toFixed(2)}">${usd(n)}</span>`;

  /* VAT next to prices, for the visitor's country. Only where Whop really adds it at payment (EU and UK):
     the rates are in assets/js/shipping.js, generated from the backend's config.yaml, the ones checkout uses.
     CFG.taxDisplay: "breakdown" = price + % VAT, then the total; "included" = the total only. */
  const TAX = window.BRAVIK_TAX || { percent: {}, varies: [] };
  // ?market=DE comes from the Google Shopping feeds with VAT prices: Google checks the page from outside
  // Europe, and must find the price of the listing. A visitor who is in a VAT country gets their own rate.
  const taxPercent = () => TAX.percent[detectCountry(true)] || TAX.percent[params.get("market")] || 0;
  const withTax = (n, pct = taxPercent()) => { const c = Math.round(n * 100); return (c + Math.round((c * pct) / 100 + 1e-9)) / 100; };
  // the product data in the page's <head> has the price without VAT: with ?market= it must match the listing too
  function dataWithTax(price) {
    if (!params.get("market") || !taxPercent()) return;
    $$('script[type="application/ld+json"]').forEach((el) => {
      const d = JSON.parse(el.textContent);
      if (d["@type"] === "Product") { d.offers.price = withTax(price).toFixed(2); el.textContent = JSON.stringify(d); }
    });
  }
  function priceHTML(n) {
    const pct = taxPercent();
    if (!pct) return money(n);
    const total = `<span class="price-tax__total">${money(withTax(n))} <small>incl. VAT</small></span>`;
    return `<span class="price-tax">${CFG.taxDisplay === "included" ? "" : `<span class="price-tax__net">${money(n)} <small>+ ${pct}% VAT</small></span>`}${total}</span>`;
  }

  const FX = { currency: null, rate: 1, fmt: null };
  const COUNTRY_CURRENCY = { PK: "PKR", US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", BD: "BDT", LK: "LKR", NP: "NPR", AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD", BH: "BHD", OM: "OMR", JO: "JOD", EG: "EGP", TR: "TRY", IL: "ILS", CH: "CHF", NO: "NOK", SE: "SEK", DK: "DKK", IS: "ISK", PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", BG: "BGN", RS: "RSD", BA: "BAM", MK: "MKD", AL: "ALL", UA: "UAH", MD: "MDL", GE: "GEL", AM: "AMD", AZ: "AZN", KZ: "KZT", UZ: "UZS", JP: "JPY", CN: "CNY", HK: "HKD", MO: "MOP", TW: "TWD", KR: "KRW", SG: "SGD", MY: "MYR", TH: "THB", ID: "IDR", PH: "PHP", VN: "VND", KH: "KHR", MM: "MMK", MN: "MNT", ZA: "ZAR", NG: "NGN", KE: "KES", GH: "GHS", MA: "MAD", TN: "TND", DZ: "DZD", TZ: "TZS", UG: "UGX", ET: "ETB", MX: "MXN", BR: "BRL", AR: "ARS", CL: "CLP", CO: "COP", PE: "PEN", UY: "UYU", PY: "PYG", BO: "BOB", DO: "DOP", JM: "JMD", TT: "TTD", CR: "CRC", GT: "GTQ", HN: "HNL", NI: "NIO", IQ: "IQD", LB: "LBP", AF: "AFN", MV: "MVR", BN: "BND", FJ: "FJD" };
  "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK AD MC SM VA ME XK".split(" ").forEach((c) => (COUNTRY_CURRENCY[c] = "EUR"));
  const TZ_COUNTRY = { "Asia/Karachi": "PK", "Europe/London": "GB", "Europe/Dublin": "IE", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Madrid": "ES", "Europe/Rome": "IT", "Europe/Amsterdam": "NL", "Europe/Brussels": "BE", "Europe/Vienna": "AT", "Europe/Zurich": "CH", "Europe/Stockholm": "SE", "Europe/Oslo": "NO", "Europe/Copenhagen": "DK", "Europe/Warsaw": "PL", "Europe/Lisbon": "PT", "Europe/Istanbul": "TR", "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Qatar": "QA", "Asia/Kuwait": "KW", "Asia/Bahrain": "BH", "Asia/Muscat": "OM", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Dhaka": "BD", "Asia/Colombo": "LK", "Asia/Kathmandu": "NP", "Asia/Singapore": "SG", "Asia/Kuala_Lumpur": "MY", "Asia/Tokyo": "JP", "Asia/Seoul": "KR", "Asia/Shanghai": "CN", "Asia/Hong_Kong": "HK", "Asia/Manila": "PH", "Asia/Jakarta": "ID", "Asia/Bangkok": "TH", "Africa/Johannesburg": "ZA", "Africa/Lagos": "NG", "Africa/Nairobi": "KE", "Africa/Cairo": "EG", "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA", "America/Mexico_City": "MX", "America/Sao_Paulo": "BR", "America/Argentina/Buenos_Aires": "AR", "Pacific/Auckland": "NZ",
    "Europe/Athens": "GR", "Europe/Prague": "CZ", "Europe/Budapest": "HU", "Europe/Bucharest": "RO", "Europe/Sofia": "BG", "Europe/Zagreb": "HR", "Europe/Ljubljana": "SI", "Europe/Bratislava": "SK", "Europe/Helsinki": "FI", "Europe/Tallinn": "EE", "Europe/Riga": "LV", "Europe/Vilnius": "LT", "Europe/Luxembourg": "LU", "Europe/Malta": "MT", "Asia/Nicosia": "CY", "Europe/Nicosia": "CY", "Asia/Famagusta": "CY", "Atlantic/Canary": "ES", "Africa/Ceuta": "ES", "Atlantic/Madeira": "PT", "Atlantic/Azores": "PT", "Europe/Belfast": "GB" };

  // placeOnly: go by the time zone alone, not the browser's language (an en-GB browser can be anywhere)
  function detectCountry(placeOnly) {
    const forced = params.get("bravik_country");
    if (forced) return forced.toUpperCase();
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
    if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Boise)/.test(tz)) return "US";
    if (/^Australia\//.test(tz)) return "AU";
    if (placeOnly) return "";
    const lang = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    const m = lang.match(/-([A-Z]{2})$/i);
    return m ? m[1].toUpperCase() : "";
  }

  function loadRates() {
    const KEY = "bravik_fx_v1", MAX = 432e5;
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (cached && cached.rates && Date.now() - cached.at < MAX) return Promise.resolve(cached.rates);
    return fetch("https://open.er-api.com/v6/latest/USD")
      .then((r) => r.json())
      .then((j) => {
        if (!j || j.result !== "success") throw new Error("rates");
        try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), rates: j.rates })); } catch (e) {}
        return j.rates;
      })
      .catch(() => (cached && cached.rates) || null);
  }

  function applyFx(root = document) {
    if (!FX.fmt) return;
    $$("[data-usd]", root).forEach((el) => {
      const v = parseFloat(el.dataset.usd);
      const text = FX.fmt(v);
      if (el.textContent !== text) { el.textContent = text; el.title = usd(v) + " USD at checkout"; }
    });
    const note = $(".bravik-fx-note");
    const msg = `Prices shown in ${FX.currency} are estimates. You’ll be charged in USD at checkout.`;
    if (note && note.textContent !== msg) { note.hidden = false; note.textContent = msg; }
  }

  let fxObserver = null;
  function initFx() {
    let chosen = null;
    try { chosen = localStorage.getItem("bravik-currency"); } catch (e) {}
    // links from Google Shopping carry ?currency=USD: the page must show the currency of the listing
    const asked = params.get("currency");
    if (asked === CFG.baseCurrency) {
      if (!chosen) { try { localStorage.setItem("bravik-currency", asked); } catch (e) {} }
      chosen = asked;
    }
    const currency = chosen || COUNTRY_CURRENCY[detectCountry()] || CFG.baseCurrency;
    // one in the phone menu, one in the footer on larger screens
    $$("[data-currency-picker]").forEach((picker) => {
      const list = [...new Set(["USD", ...Object.values(COUNTRY_CURRENCY)])].sort();
      picker.innerHTML = list.map((c) => `<option value="${c}"${c === currency ? " selected" : ""}>${c}</option>`).join("");
      picker.onchange = () => { try { localStorage.setItem("bravik-currency", picker.value); } catch (e) {}
        const url = new URL(location.href);
        if (url.searchParams.has("currency")) { url.searchParams.delete("currency"); location.replace(url); } else location.reload();
      };
    });
    if (currency === CFG.baseCurrency) return;
    loadRates().then((rates) => {
      if (!rates || !rates[currency]) return;
      const rate = rates[currency];
      const digits = rate >= 50 ? 0 : 2;
      const opts = { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits };
      let f;
      try { f = new Intl.NumberFormat("en", Object.assign({ currencyDisplay: "narrowSymbol" }, opts)); if (/\$/.test(f.format(1))) f = null; } catch (e) {}
      f = f || new Intl.NumberFormat("en", opts);
      Object.assign(FX, { currency, rate, fmt: (v) => f.format(v * rate) });
      applyFx();
      if (!fxObserver) { fxObserver = new MutationObserver(() => applyFx()); fxObserver.observe(document.body, { childList: true, subtree: true }); }
    });
  }

  /* ------------------------------------------------ delivery estimate
     Same times and prices as checkout: the ones saved on the admin's Delivery page. Until the backend answers,
     the last times seen on this device show, or else assets/js/shipping.js, which is generated from
     the backend's config.yaml (python -m scripts.export_shipping). Calendar days, counted from today. */
  const delivered = (code) => !((window.BRAVIK_SHIPPING || {}).not_delivered || []).includes(code);
  const TIMES_KEY = "bravik-delivery-times";
  let liveTimes = null;
  function liveDeliveryTimes() {
    return liveTimes = liveTimes || api("/api/store/delivery-times").then((t) => {
      if (!t || !t.countries) throw new Error("No delivery times");
      try { localStorage.setItem(TIMES_KEY, JSON.stringify(t)); } catch (e) {}
      return t;
    });
  }
  /* Price of delivering one of this product, worked out like checkout: the country's rate (once per order), plus the
     extra for hoodies, pants, sets and tracksuits, plus VAT where the prices on the page include it. */
  function deliveryCostHTML(ship, code, where, p) {
    const known = ship.rates ? ship : window.BRAVIK_SHIPPING;  // times saved on the device before prices were added
    const rates = (known || {}).rates;
    const base = rates && code ? (code in rates.countries ? rates.countries[code] : rates.default) : null;
    if (base == null) return "";
    const extras = known.extra || {};
    const extra = (p.group === "tracksuits" && extras.Tracksuits) || extras[p.type] || 0;
    const cost = (base + extra) / 100, pct = TAX.percent[code] || 0;
    const shown = pct && CFG.taxDisplay === "included" ? withTax(+p.price + cost, pct) - withTax(+p.price, pct) : cost;
    const vat = !pct ? "" : CFG.taxDisplay === "included" ? "incl. VAT, " : `+ ${pct}% VAT, `;
    return `<p class="bravik-delivery bravik-delivery--cost"><strong>Delivery cost ${where}:</strong> ${cost ? `${money(shown)} <span style="opacity:.7">(${vat}${extra ? "for one item" : "per order"})</span>` : "Free"}</p>`;
  }
  function deliveryTimes(live) {
    let seen = null;
    try { seen = JSON.parse(localStorage.getItem(TIMES_KEY)); } catch (e) {}
    return live || (seen && seen.countries ? seen : window.BRAVIK_SHIPPING);
  }
  /* An announcement's text, with {country} and {days} filled in for this visitor */
  const THE = "AE BS CF CG CD DO GB GM KM KY MH MV NL PH SB SC TC US VG VI".split(" ");
  function announcementText(a, live) {
    if (!/\{(country|days)\}/.test(a.text)) return a.text;
    const ship = deliveryTimes(live), code = detectCountry();
    const m = /(\d+)(?:\s*[-–]\s*(\d+))?/.exec((ship && code && (ship.countries[code] || ship.default)) || "");
    let name = "";
    try { name = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" }).of(code) || ""; } catch (e) {}
    if (!m || !name || !delivered(code)) return a.otherwise;
    return a.text.replace("{country}", (THE.includes(code) ? "the " : "") + name).replace("{days}", m[0].replace(/\s*-\s*/, "–"));
  }
  function deliveryHTML(p, live) {
    const ship = deliveryTimes(live);
    if (!ship) return "";
    const code = detectCountry();
    if (!delivered(code)) return `<p class="bravik-delivery"><strong>Sorry, we don’t deliver to ${esc(new Intl.DisplayNames(["en"], { type: "region" }).of(code))}.</strong></p>`;
    const days = (code && ship.countries[code]) || ship.default;
    const m = /(\d+)(?:\s*[-–]\s*(\d+))?/.exec(days || "");
    if (!m) return "";
    const lo = +m[1], hi = +(m[2] || m[1]);
    const add = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
    const fmt = { weekday: "short", month: "short", day: "numeric" };
    let name = "";
    try { if (code) name = new Intl.DisplayNames(["en"], { type: "region" }).of(code); } catch (e) {}
    const where = name ? `to ${esc(name)}` : "";
    return `<p class="bravik-delivery"><strong>Estimated delivery ${where}:</strong> ${add(lo).toLocaleDateString("en-US", fmt)}${hi > lo ? " – " + add(hi).toLocaleDateString("en-US", fmt) : ""} <span style="opacity:.7">(${lo}${hi > lo ? "–" + hi : ""} days)</span></p>${deliveryCostHTML(ship, code, where, p)}`;
  }

  /* ------------------------------------------------ colours */
  const COLOR_HEX = { White: "#efeeea", Black: "#121214", Grey: "#8e8e8e", "Light Grey": "#c9c5c8", "Charcoal Grey": "#4d4b45", Gold: "#f0a01c", "Forest Green": "#28533f", Navy: "#273148", "Slate Blue": "#718793", Burgundy: "#822b40", Red: "#c0283d", Silver: "#c9c9cf", Teal: "#1aa59a", Blue: "#2f5fd0", Orange: "#e2701d", Purple: "#7b3fb8", Pink: "#e889b5", Cream: "#e9dfc6", "Dark Navy": "#1b2238", Velvet: "#7a1730" };
  function swatchStyle(color) {
    const [base, print] = color.split(" / ");
    const b = COLOR_HEX[base] || "#777";
    if (!print) return `--swatch:${b}`;
    const p = COLOR_HEX[print.replace(/ Print$/, "")] || "#999";
    return `--swatch:linear-gradient(135deg,${b} 0 55%,${p} 55% 100%)`;
  }

  /* ------------------------------------------------ product helpers */
  const firstOf = (p) => Object.fromEntries(p.options.map(([n, v]) => [n, v[0]]));
  function variantImage(p, sel, changed) {
    if (p.type === "Sets") {
      const key = changed && changed !== "Size" ? changed : null;
      return key ? p.vi[key + ":" + sel[key]] : null;
    }
    if (p.type === "Shirts") return p.vi[sel.Color + "|" + sel.Sleeve];
    return p.vi[sel.Color];
  }
  const CARD_DEFAULT_COLOR = { "bravik-shirt-01-thorn-crest": "Black / Red Print" };
  function cardSwatches(p) {
    if (p.type === "Sets") return [];
    const colors = p.options[0][1];
    if (p.type === "Shirts") {
      const pre = p.handle.match(/^bravik-shirt-\d+/)[0] + "-";
      const sleeve = p.options[1][1][0];
      const fb = new Set(p.images.filter((i) => i.endsWith("-front-back.png")));
      const slug = (c) => c.toLowerCase().replace(" / ", "-").replace(/ /g, "-");
      const def = CARD_DEFAULT_COLOR[p.handle] || colors.find((c) => !fb.has(pre + slug(c) + "-front-back.png") && /^Black/.test(c)) || colors[0];
      return colors.map((c) => ({ color: c, image: c === def ? p.images[0] : fb.has(pre + slug(c) + "-front-back.png") ? pre + slug(c) + "-front-back.png" : p.vi[c + "|" + sleeve], def: c === def }));
    }
    return colors.map((c) => ({ color: c, image: p.vi[c], def: p.vi[c] === p.images[0] }));
  }

  // `color` shows the card in that color instead of the first one, and opens the product in it
  function cardHTML(p, i, color) {
    const sw = cardSwatches(p);
    const picked = sw.find((s) => s.color === color);
    const def = picked || sw.find((s) => s.def) || sw[0];
    const link = url.product(p.handle) + (picked ? "?color=" + encodeURIComponent(color) + (p.type === "Shirts" ? "&sleeve=Long%20Sleeve" : "") : "");
    const label = p.type === "Sets" ? (p.hoodie ? "Hoodie + " : "Shirt + ") + p.kind : def ? def.color : "";
    const number = String(i + 1).padStart(2, "0");
    return `<article class="br-lux-card" data-br-reveal data-card>
      <a href="${link}" aria-label="Explore ${esc(p.title)}">
        <div class="br-lux-card__media">
          <span class="br-lux-card__number" aria-hidden="true">${number}</span>
          <img class="br-lux-card__image" src="${img(picked ? picked.image : p.images[0])}" alt="${esc(p.title)}${def ? " — " + esc(def.color) : ""}" loading="lazy" width="600" height="600">
          <span class="br-lux-card__view">Explore this piece<span aria-hidden="true">↗</span></span>
        </div>
      </a>
      <div class="br-lux-card__info">
        <div><p class="br-lux-card__category">${p.group ? COLLECTIONS[p.group].title : TYPE_LABEL[p.type]}</p><h3><a href="${link}">${esc(p.title)}</a></h3></div>
        <p class="br-lux-card__price">${priceHTML(p.price)}</p>
      </div>
      <div class="br-lux-card__colors">
        <div class="br-lux-swatches" aria-label="Color previews for ${esc(p.title)}">
          ${sw.map((s) => `<button type="button" class="br-lux-swatch" data-swatch data-color="${esc(s.color)}" data-image="${img(s.image)}" aria-label="Preview ${esc(s.color)}" aria-pressed="${s === def}"><span style="${swatchStyle(s.color)}"></span></button>`).join("")}
        </div>
        <span class="br-lux-card__color" data-card-color aria-live="polite">${esc(label)}</span>
      </div>
    </article>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-swatch]");
    if (!b) return;
    const card = b.closest("[data-card]");
    const im = $(".br-lux-card__image", card);
    im.src = b.dataset.image;
    $$("[data-swatch]", card).forEach((s) => s.setAttribute("aria-pressed", String(s === b)));
    $("[data-card-color]", card).textContent = b.dataset.color;
  });

  /* ------------------------------------------------ cart */
  const CART_KEY = "bravik-cart-v1";
  const cart = {
    items: (() => { try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]").filter((i) => BY_HANDLE[i.handle]); } catch (e) { return []; } })(),
    save() { try { localStorage.setItem(CART_KEY, JSON.stringify(this.items)); } catch (e) {} renderCart(); },
    add(handle, options, qty) {
      const key = handle + "|" + Object.values(options).join("|");
      const ex = this.items.find((i) => i.key === key);
      if (ex) ex.qty += qty; else this.items.push({ key, handle, options, qty });
      this.save();
    },
    setQty(key, qty) { const it = this.items.find((i) => i.key === key); if (!it) return; it.qty = Math.max(0, Math.min(99, qty)); if (!it.qty) this.items = this.items.filter((i) => i !== it); this.save(); },
    count() { return this.items.reduce((a, i) => a + i.qty, 0); },
    total() { return this.items.reduce((a, i) => a + BY_HANDLE[i.handle].price * i.qty, 0); },
  };

  function lineImage(item) {
    const p = BY_HANDLE[item.handle];
    if (p.type === "Sets") return p.images[0];
    return variantImage(p, item.options) || p.images[0];
  }

  function renderCart() {
    const n = cart.count();
    $$("[data-cart-count]").forEach((el) => { el.textContent = n; el.hidden = !n; });
    const body = $("#cart-body"), foot = $("#cart-foot");
    if (!body) return;
    if (!cart.items.length) {
      body.innerHTML = `<div class="drawer__empty"><p>Your cart is empty.</p><a class="btn btn--ghost" href="/collections/all/">Continue shopping</a></div>`;
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = cart.items.map((it) => {
      const p = BY_HANDLE[it.handle];
      return `<div class="line">
        <a href="${url.product(p.handle)}"><img src="${img(lineImage(it))}" alt="" loading="lazy"></a>
        <div>
          <a class="line__title" href="${url.product(p.handle)}">${esc(p.title)}</a>
          <p class="line__meta">${Object.entries(it.options).map(([k, v]) => esc(k) + ": " + esc(v)).join(" · ")}</p>
          <div class="line__row">
            <div class="qty"><button type="button" data-line-qty="-1" data-key="${esc(it.key)}" aria-label="Decrease quantity">−</button><input type="number" value="${it.qty}" min="0" max="99" data-line-input data-key="${esc(it.key)}" aria-label="Quantity"><button type="button" data-line-qty="1" data-key="${esc(it.key)}" aria-label="Increase quantity">+</button></div>
            <span class="line__price">${money(withTax(p.price * it.qty))}</span>
          </div>
          <button type="button" class="line__remove" data-line-remove data-key="${esc(it.key)}">Remove</button>
        </div>
      </div>`;
    }).join("");
    $("#cart-total").innerHTML = priceHTML(cart.total());
    applyFx(body); applyFx(foot);
  }

  /* "Check out" (whole cart) and "Buy it now" (one item) both go to checkout.html. */
  const BUY_NOW_KEY = "bravik-buy-now";
  function checkout(items, buyNow) {
    if (!items.length) return;
    try {
      if (buyNow) sessionStorage.setItem(BUY_NOW_KEY, JSON.stringify(items));
      else sessionStorage.removeItem(BUY_NOW_KEY);
    } catch (e) {}
    location.href = "/checkout.html" + (buyNow ? "?buy=now" : "");
  }

  /* ------------------------------------------------ toast */
  let toastTimer;
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("is-shown");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("is-shown"), 2600);
  }

  /* ------------------------------------------------ layout (announcement, header, footer, drawers) */
  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    sun: '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    moon: '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    insta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  };

  function renderLayout(page) {
    const MENU = [
      ["Clothing", [["all", "All products"], ["shirts", "Compression Shirts"], ["hoodies", "Oversized Hoodies"], ["pants", "Oversized Pants"], ["shorts", "Shorts"]]],
      ["Sets", [["sets", "All sets"], ["shirt-sets", "Shirt Sets"], ["shorts-sets", "Shorts Sets"], ["tracksuits", "Tracksuits"]]],
      ["Styles", [["thorn-series", "Thorn Series"], ["tribal-series", "Tribal Series"], ["gothic-lettering", "Gothic Lettering"], ["no-gi-mma-kit", "No-Gi &amp; MMA Kit"]]],
    ];
    const here = page === "collection" && !params.get("q") ? HANDLE || params.get("handle") || "all" : "";
    const navLink = (h, t, on) => `<a href="${h}"${on ? ' aria-current="page"' : ""}>${t}</a>`;
    const ann = CFG.announcements;
    document.body.insertAdjacentHTML("afterbegin", `
      <a class="skip-link" href="#main">Skip to content</a>
      <aside class="announce" aria-label="Announcements">
        <button type="button" data-ann="-1" aria-label="Previous announcement"${ann.length < 2 ? " hidden" : ""}>‹</button>
        <div class="announce__slides">${ann.map((a, i) => a.href ? `<a class="announce__slide${i ? "" : " is-active"}" href="${a.href}">${esc(announcementText(a))}</a>` : `<span class="announce__slide${i ? "" : " is-active"}">${esc(announcementText(a))}</span>`).join("")}</div>
        <button type="button" data-ann="1" aria-label="Next announcement"${ann.length < 2 ? " hidden" : ""}>›</button>
      </aside>
      <header class="site-header">
        <div class="site-header__row">
          <button type="button" class="icon-btn menu-toggle" data-menu aria-label="Menu" aria-expanded="false">${ICON.menu}</button>
          <a class="site-logo" href="/">Bravik</a>
          <nav class="site-nav" id="site-nav" aria-label="Primary">
            ${navLink("/", "Home", page === "home")}
            <div class="site-products">
              <button type="button" data-products-toggle aria-expanded="false" aria-controls="products-menu"${page === "collection" || page === "product" ? ' class="is-current"' : ""}>Products</button>
              <div class="site-products__menu" id="products-menu">${MENU.map(([name, links]) => `<div><p>${name}</p>${links.map(([h, t]) => navLink(url.collection(h), t, h === here)).join("")}</div>`).join("")}</div>
            </div>
            ${navLink("/contact.html", "Contact", page === "contact")}
            <label class="currency-picker site-nav__currency"><span>Currency</span><select data-currency-picker></select></label>
            <button type="button" class="site-nav__theme" data-theme-toggle>${ICON.sun}${ICON.moon}<span data-theme-name></span></button>
          </nav>
          <div class="site-actions">
            <button type="button" class="icon-btn theme-btn" data-theme-toggle>${ICON.sun}${ICON.moon}</button>
            <button type="button" class="icon-btn" data-open-search aria-label="Search">${ICON.search}</button>
            <button type="button" class="icon-btn" data-open-cart aria-label="Cart">${ICON.cart}<span class="cart-count" data-cart-count hidden>0</span></button>
          </div>
        </div>
      </header>`);

    document.body.insertAdjacentHTML("beforeend", `
      <footer class="site-footer">
        <section class="newsletter" id="bravik-newsletter">
          <div><p class="br-lux-kicker">The inner circle</p><h2>Join the inner circle.</h2><p>New drops, restocks and members-only offers. No spam — just the ritual.</p></div>
          <form data-newsletter><label class="visually-hidden" for="nl-email">Email</label><input id="nl-email" type="email" name="email" placeholder="Email address" required><button type="submit">Subscribe</button></form>
        </section>
        <div class="footer-main">
          <a href="/"><img src="/assets/img/brand/bravik-logo.png" alt="Bravik" width="115" height="44" loading="lazy"></a>
          <nav class="footer-links" aria-label="Footer">
            <a href="/collections/shirts/">Compression Shirts</a><a href="/collections/hoodies/">Oversized Hoodies</a><a href="/collections/pants/">Oversized Pants</a><a href="/collections/shorts/">Shorts</a><a href="/collections/sets/">Sets</a><a href="/#about">About</a><a href="/contact.html">Contact</a>
          </nav>
          <a class="icon-btn" href="${CFG.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICON.insta}</a>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Bravik</span>
          <label class="currency-picker footer-currency"><span>Currency</span><select data-currency-picker></select></label>
          <nav class="footer-links" aria-label="Terms and Policies">
            <a href="/policies/privacy-policy/">Privacy policy</a><a href="/policies/terms-of-service/">Terms of service</a><a href="/policies/shipping-policy/">Shipping policy</a><a href="/policies/refund-policy/">Refund policy</a><a href="/policies/contact-information/">Contact information</a>
          </nav>
        </div>
      </footer>
      <div class="drawer-overlay" data-close-all></div>
      <aside class="drawer" id="cart-drawer" aria-label="Cart" aria-hidden="true">
        <div class="drawer__head"><h2>Cart</h2><button type="button" class="icon-btn" data-close-all aria-label="Close cart">${ICON.close}</button></div>
        <div class="drawer__body" id="cart-body"></div>
        <div class="drawer__foot" id="cart-foot" hidden>
          <div class="drawer__total"><span>Subtotal</span><strong id="cart-total"></strong></div>
          <p class="drawer__note">Delivery charges are added at checkout. You’ll be charged in USD.</p>
          <button type="button" class="btn btn--block" data-checkout>Check out</button>
        </div>
      </aside>
      <div class="search-panel" id="search-panel" aria-hidden="true">
        <form role="search" data-search-form><label class="visually-hidden" for="q">Search</label><input id="q" name="q" type="search" placeholder="Search Bravik…" autocomplete="off"><button type="button" class="icon-btn" data-close-all aria-label="Close search">${ICON.close}</button></form>
        <div class="search-results" id="search-results"></div>
      </div>
      <button type="button" class="br-motion" data-br-motion data-pause="Pause motion" data-play="Play motion">Pause motion</button>`);

    // announcement rotation
    let a = 0; const slides = $$(".announce__slide");
    if (API) liveDeliveryTimes().then((t) => slides.forEach((s, i) => { s.textContent = announcementText(ann[i], t); })).catch(() => {});
    const show = (d) => { slides[a].classList.remove("is-active"); a = (a + d + slides.length) % slides.length; slides[a].classList.add("is-active"); };
    $$("[data-ann]").forEach((b) => b.addEventListener("click", () => show(+b.dataset.ann)));
    setInterval(() => !document.documentElement.classList.contains("br-motion-off") && show(1), 5000);

    // mobile menu
    $("[data-menu]").addEventListener("click", (e) => { const open = $("#site-nav").classList.toggle("is-open"); e.currentTarget.setAttribute("aria-expanded", open); });

    // Products opens the categories. In the phone menu they start open; on larger screens a click elsewhere or Escape closes them
    const prodToggle = $("[data-products-toggle]"), phone = matchMedia("(max-width: 749px)");
    const openProducts = (on) => { prodToggle.setAttribute("aria-expanded", on); prodToggle.parentElement.classList.toggle("is-open", on); };
    openProducts(phone.matches);
    phone.addEventListener("change", () => openProducts(phone.matches));
    prodToggle.addEventListener("click", () => openProducts(prodToggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("click", (e) => { if (!phone.matches && !e.target.closest(".site-products")) openProducts(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !phone.matches && prodToggle.getAttribute("aria-expanded") === "true") { openProducts(false); prodToggle.focus(); } });

    // light and dark: the page's head picks the theme before anything shows; the visitor's own choice is remembered
    const root = document.documentElement, deviceDark = matchMedia("(prefers-color-scheme: dark)");
    const setTheme = (t) => {
      root.dataset.theme = t;
      const other = t === "light" ? "Dark" : "Light";
      $$("[data-theme-toggle]").forEach((b) => { b.setAttribute("aria-label", `Switch to ${other.toLowerCase()} theme`); b.title = `${other} theme`; });
      $("[data-theme-name]").textContent = `${other} theme`;
      const bar = $("meta[name=theme-color]"); if (bar) bar.content = t === "light" ? "#ffffff" : "#0b0b0c";
    };
    setTheme(root.dataset.theme || "dark");
    $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => {
      const t = root.dataset.theme === "light" ? "dark" : "light";
      try { localStorage.setItem("bravik-theme", t); } catch (e) {}
      setTheme(t);
    }));
    deviceDark.addEventListener("change", (e) => {
      let chosen = null; try { chosen = localStorage.getItem("bravik-theme"); } catch (err) {}
      if (!chosen) setTheme(e.matches ? "dark" : "light");
    });

    // drawers
    const closeAll = () => { document.body.classList.remove("drawer-open", "search-open"); $("#cart-drawer").setAttribute("aria-hidden", "true"); $("#search-panel").setAttribute("aria-hidden", "true"); };
    window.BRAVIK_openCart = () => { closeAll(); document.body.classList.add("drawer-open"); $("#cart-drawer").setAttribute("aria-hidden", "false"); };
    $$("[data-open-cart]").forEach((b) => b.addEventListener("click", window.BRAVIK_openCart));
    $("[data-open-search]").addEventListener("click", () => { closeAll(); document.body.classList.add("search-open"); $("#search-panel").setAttribute("aria-hidden", "false"); setTimeout(() => $("#q").focus(), 50); runSearch(""); });
    $$("[data-close-all]").forEach((b) => b.addEventListener("click", closeAll));
    document.addEventListener("keydown", (e) => e.key === "Escape" && closeAll());

    // cart actions
    document.addEventListener("click", (e) => {
      const q = e.target.closest("[data-line-qty]");
      if (q) { const it = cart.items.find((i) => i.key === q.dataset.key); cart.setQty(q.dataset.key, it.qty + +q.dataset.lineQty); }
      const r = e.target.closest("[data-line-remove]");
      if (r) cart.setQty(r.dataset.key, 0);
      if (e.target.closest("[data-checkout]")) checkout(cart.items);
    });
    document.addEventListener("change", (e) => { if (e.target.matches("[data-line-input]")) cart.setQty(e.target.dataset.key, parseInt(e.target.value, 10) || 0); });

    // search
    $("#q").addEventListener("input", (e) => runSearch(e.target.value));
    $("[data-search-form]").addEventListener("submit", (e) => { e.preventDefault(); location.href = "/collection.html?q=" + encodeURIComponent($("#q").value); });

    // newsletter (no backend on a static site → opens an email)
    $("[data-newsletter]").addEventListener("submit", (e) => {
      e.preventDefault();
      const em = e.target.email.value;
      location.href = `mailto:${CFG.email}?subject=${encodeURIComponent("Join the inner circle")}&body=${encodeURIComponent("Please add me to the Bravik inner circle: " + em)}`;
    });

    // motion toggle (bravik.js)
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let paused = reduced.matches; try { paused = paused || localStorage.getItem("bravik-motion") === "off"; } catch (e) {}
    const mb = $("[data-br-motion]");
    const apply = () => { const off = paused || reduced.matches; document.documentElement.classList.toggle("br-motion-off", off); mb.setAttribute("aria-pressed", String(off)); mb.textContent = off ? mb.dataset.play : mb.dataset.pause; };
    mb.addEventListener("click", () => { paused = !paused; try { localStorage.setItem("bravik-motion", paused ? "off" : "on"); } catch (e) {} apply(); });
    apply();

    renderCart();
  }

  function searchProducts(q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return PRODUCTS.filter((p) => {
      const hay = (p.title + " " + TYPE_LABEL[p.type] + " " + p.options.map((o) => o[1].join(" ")).join(" ")).toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }
  function runSearch(q) {
    const box = $("#search-results");
    const res = q.trim() ? searchProducts(q) : COLLECTIONS.all.products.slice(0, 8).map((h) => BY_HANDLE[h]);
    box.innerHTML = res.length
      ? res.slice(0, 24).map((p) => `<a href="${url.product(p.handle)}"><img src="${img(p.images[0])}" alt="" loading="lazy"><span>${esc(p.title)}<br>${priceHTML(p.price)}</span></a>`).join("")
      : `<p style="color:#a99f9c;font-size:13px">No results for “${esc(q)}”.</p>`;
    applyFx(box);
  }

  /* ------------------------------------------------ home hero: slides every 5 seconds
     Waits while the mouse or keyboard is on it, the tab is hidden, or motion is paused. Arrows, dots and swipes always work. */
  function initHero() {
    const box = $("[data-hero]"), slides = $$("[data-slide]", box), dots = $$("[data-hero-dot]", box);
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let at = 0, timer = 0, busy = false;
    // the other pictures load once the page is done, so the first one shows as fast as before
    const load = () => $$("[data-src]", box).forEach((im) => {
      $$("[data-srcset]", im.parentElement).forEach((s) => { s.srcset = s.dataset.srcset; });
      im.src = im.dataset.src; im.removeAttribute("data-src");
    });
    if (document.readyState === "complete") load(); else window.addEventListener("load", load, { once: true });
    const go = async (to, dir) => {
      to = (to + slides.length) % slides.length;
      if (to === at || busy) return;
      busy = true;
      load();
      const from = slides[at], next = slides[to];
      try { await $("img", next).decode(); } catch (e) {}
      next.style.transition = "none"; next.style.transform = `translateX(${dir * 100}%)`; next.classList.add("is-active"); next.inert = false;
      next.offsetWidth;  // the start position must apply before the slide moves
      next.style.transition = ""; next.style.transform = "";
      from.style.transform = `translateX(${dir * -100}%)`; from.inert = true;
      dots.forEach((d, i) => i === to ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
      at = to;
      // the old slide stays until the new one has really arrived, also on slow phones
      const done = () => { clearTimeout(late); next.removeEventListener("transitionend", ended); from.classList.remove("is-active"); from.style.transform = ""; busy = false; };
      const ended = (e) => { if (e.target === next) done(); };
      const late = setTimeout(done, document.documentElement.classList.contains("br-motion-off") || still.matches ? 50 : 2000);
      next.addEventListener("transitionend", ended);
    };
    const wait = () => { clearInterval(timer); timer = setInterval(() => {
      if (document.hidden || still.matches || document.documentElement.classList.contains("br-motion-off") || box.matches(":hover") || box.querySelector(":focus-visible")) return;
      go(at + 1, 1);
    }, 5000); };
    $$("[data-hero-step]", box).forEach((b) => b.addEventListener("click", () => { go(at + +b.dataset.heroStep, +b.dataset.heroStep); wait(); }));
    dots.forEach((d, i) => d.addEventListener("click", () => { go(i, i > at ? 1 : -1); wait(); }));
    let x = 0, y = 0;
    box.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { const d = dx < 0 ? 1 : -1; go(at + d, d); wait(); }
    }, { passive: true });
    wait();
  }

  /* ------------------------------------------------ reveal on scroll */
  function initReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("br-revealed"); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$("[data-br-reveal]").forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("br-reveal-ready"); io.observe(el); } });
  }

  /* ------------------------------------------------ reviews: written on the order page, published in the admin.
     The section stays hidden until there is at least one. */
  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  const regionName = (c) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c); } catch (e) { return ""; } };
  const reviewCard = (r) => `<figure class="br-reviews__card"><div class="br-reviews__stars" role="img" aria-label="${r.rating} out of 5 stars">${stars(r.rating)}</div><blockquote>${esc(r.text)}</blockquote><figcaption><strong>${esc(r.name)}</strong>${BY_HANDLE[r.product] ? `<a href="${url.product(r.product)}">${esc(BY_HANDLE[r.product].title)}</a>` : ""}${r.verified ? `<span class="br-reviews__verified">Verified purchase${r.country ? " · " + esc(regionName(r.country)) : ""}</span>` : ""}</figcaption></figure>`;
  const reviewScore = (count, total) => { const avg = total / count; return `<b>${stars(Math.round(avg))}</b> ${avg.toFixed(2)} (${count})`; };
  const reviewsHTML = () => `<section class="br-reviews" aria-labelledby="reviews-title" hidden>
      <div class="br-reviews__head"><div><p class="br-lux-kicker">Customers are saying</p><h2 id="reviews-title">Worn in the work.</h2></div><p class="br-reviews__score" data-review-score></p></div>
      <div class="br-reviews__grid" data-review-grid></div>
      <button type="button" class="btn btn--ghost br-reviews__more" data-review-more hidden>Show more reviews</button>
    </section>`;
  /* On a product page that product's reviews come first. */
  function loadReviews(handle) {
    const grid = $("[data-review-grid]"), more = $("[data-review-more]");
    if (!grid || !API) return;
    api("/api/store/reviews").then((d) => {
      if (!d.count) return;
      let list = d.items.map((r) => ({ name: r.name, product: r.handle, text: r.body, rating: r.rating, country: r.country, verified: true }));
      if (handle) list = list.filter((r) => r.product === handle).concat(list.filter((r) => r.product !== handle));
      let shown = 6;
      const draw = () => { grid.innerHTML = list.slice(0, shown).map(reviewCard).join(""); more.hidden = shown >= list.length; };
      more.addEventListener("click", () => { shown += 6; draw(); });
      $("[data-review-score]").innerHTML = reviewScore(d.count, d.stars);
      draw();
      grid.closest(".br-reviews").hidden = false;
    }).catch(() => {});
  }

  /* ================================================ PAGES */
  // the moving line; it is shown twice in a row so the loop has no gap
  const QUOTES = ["Gothic spirit. Athletic intent.", "Forged in discipline.", "Train in the dark. Shine in the fight.", "Pain is the ritual.", "No crown without scars.", "Built dark. Worn loud.",
    "Silence the doubt. Lift the weight.", "Strength is a sacred art.", "Bleed effort. Fear nothing.", "Rise from every ruin.", "Your shadow trains too.", "Earn your armor."];
  function pageHome() {
    const featured = [
      "bravik-hoodie-01-crimson-wings", "bravik-hoodie-02-raven-wings", "bravik-hoodie-14-fallen-angel", "bravik-hoodie-03-tribal-crest",
      "bravik-shirt-12-thorn-cross", "bravik-shirt-03-twin-fang", "bravik-shirt-01-thorn-crest", "bravik-shirt-11-thorn-wings",
      "bravik-pants-01-diagonal-thorn", "bravik-pants-02-twin-tribal", "bravik-pants-03-split-thorn", "bravik-pants-04-crimson-thorn",
      "bravik-shorts-01-tribal-wings", "bravik-shorts-02-ruthless", "bravik-shorts-04-tribal-spine", "bravik-shorts-07-folk-lord",
      "set-thorn-crest-shirt-diagonal-thorn-pants", "set-inferno-sigil-shirt-split-thorn-pants", "set-twin-fang-shirt-twin-tribal-pants", "set-emerald-wings-shirt-gothic-thorn-pants",
    ].map((h) => BY_HANDLE[h]);
    const featuredColor = { "bravik-hoodie-02-raven-wings": "White / Blue Print", "bravik-hoodie-03-tribal-crest": "Light Grey",
      "bravik-shirt-12-thorn-cross": "Black", "bravik-shirt-03-twin-fang": "White / Blue Print", "bravik-shirt-01-thorn-crest": "Black / Red Print", "bravik-shirt-11-thorn-wings": "White" };
    // the slides after the athlete photo; each picture has a wide file and a -phone file in assets/img/hero/
    const HERO = [
      { pic: "hoodies", kicker: "Heavyweight 380 GSM cotton", head: "Oversized zip up hoodies.", cta: "Shop hoodies", href: url.collection("hoodies"),
        alt: "Models wearing Bravik oversized zip up hoodies: black with red tribal graphics, white with teal wings, and black with a silver tribal crest." },
      { pic: "red", kicker: "Thorn Cross compression shirt", head: "", cta: "Shop this shirt", href: url.product("bravik-shirt-12-thorn-cross") + "?color=Black",
        alt: "Bravik, built for performance. Black gothic compression shirt in a red cathedral gym: reinforced flatlock seams, gothic designs, 4-way compression fit, moisture wicking." },
      { pic: "shirts", kicker: "Short and long sleeve", head: "Gothic compression shirts.", cta: "Shop shirts", href: url.collection("shirts"),
        alt: "Athletes in a gym wearing Bravik compression shirts: black with a red graphic, black with a silver cross on the back, and white with navy wings." },
    ];
    $("#main").innerHTML = `<div class="br-lux">
      <section class="br-campaign" aria-label="Featured" aria-roledescription="carousel">
        <div class="br-campaign__visual" data-hero>
          <div class="br-campaign__slide is-active" data-slide role="group" aria-roledescription="slide" aria-label="1 of ${HERO.length + 1}">
          <img src="/assets/img/brand/bravik-athlete-campaign.webp" alt="Bravik — built for performance. Athlete wearing a black gothic graphic shirt in a gym." class="br-campaign__image" fetchpriority="high">
          <div class="br-campaign__beam" aria-hidden="true"></div>
          <span class="br-campaign__issue" aria-hidden="true">BR / 001</span>
          <div class="br-campaign__title"><p class="br-lux-kicker"><span class="br-campaign__pulse" aria-hidden="true"></span>Bravik / Gothic athletic wear</p><h1 class="br-campaign__head">Wear your mindset.</h1></div>
          <a class="br-lux-button br-campaign__cta" href="${url.collection("all")}">Shop all <span aria-hidden="true">↗</span></a>
          </div>
          ${HERO.map((s, i) => `<div class="br-campaign__slide br-campaign__slide--shade" data-slide role="group" aria-roledescription="slide" aria-label="${i + 2} of ${HERO.length + 1}" inert>
            <picture><source media="(max-width:749px)" data-srcset="/assets/img/hero/${s.pic}-phone.webp"><img data-src="/assets/img/hero/${s.pic}.webp" alt="${esc(s.alt)}" class="br-campaign__image" draggable="false"></picture>
            <div class="br-campaign__title"><p class="br-lux-kicker"><span class="br-campaign__pulse" aria-hidden="true"></span>${s.kicker}</p>${s.head ? `<h2 class="br-campaign__head">${s.head}</h2>` : ""}</div>
            <a class="br-lux-button br-campaign__cta" href="${s.href}">${s.cta} <span aria-hidden="true">↗</span></a>
          </div>`).join("")}
          <button type="button" class="br-campaign__arrow br-campaign__arrow--prev" data-hero-step="-1" aria-label="Previous slide">‹</button>
          <button type="button" class="br-campaign__arrow br-campaign__arrow--next" data-hero-step="1" aria-label="Next slide">›</button>
          <div class="br-campaign__dots">${[null, ...HERO].map((s, i) => `<button type="button" data-hero-dot="${i}" aria-label="Show slide ${i + 1}"${i ? "" : ' aria-current="true"'}></button>`).join("")}</div>
        </div>
      </section>
      <div class="br-lux-marquee" role="img" aria-label="${QUOTES.join(" ")}"><div class="br-lux-marquee__track" aria-hidden="true">${QUOTES.map((q) => `<span>${q} <b>✦</b></span>`).join("").repeat(2)}</div></div>
      <section class="br-lux-wrap br-lux-wrap--first" aria-labelledby="catalog-title">
        <div class="br-lux-heading br-lux-heading--compact" data-br-reveal>
          <div><p class="br-lux-kicker">01 / Selected pieces</p><h2 id="catalog-title">Choose your expression.</h2></div>
          <div class="br-lux-heading__aside"><a class="br-lux-link" href="${url.collection("all")}">Shop all pieces <span aria-hidden="true">↗</span></a></div>
        </div>
        <div class="br-lux-products">${featured.map((p, i) => cardHTML(p, i, featuredColor[p.handle])).join("")}</div>
        <div class="br-lux-catalog__end"><span>Every graphic. Every color. Find your expression.</span><a class="br-lux-button br-lux-button--outline" href="${url.collection("all")}">Explore the complete collection <span aria-hidden="true">↗</span></a></div>
      </section>
      <section class="br-lux-about br-lux-wrap" id="about" aria-labelledby="about-title">
        <div data-br-reveal>
          <p class="br-lux-kicker">02 / About Bravik</p>
          <h2 id="about-title">Gothic spirit. Athletic intent.</h2>
          <p class="br-lux-creed__text">Bravik makes gym wear for people who train hard and dress dark. Every piece carries gothic and tribal artwork, from compression shirts and shorts to heavyweight 380 GSM hoodies and matching sets. Wear it to train, or wear it out.</p>
          <a class="br-lux-button" href="${url.collection("all")}">Shop all <span aria-hidden="true">↗</span></a>
        </div>
        <img src="/assets/img/brand/bravik-about-1200.webp" srcset="/assets/img/brand/bravik-about-720.webp 720w, /assets/img/brand/bravik-about-1200.webp 1200w" sizes="(max-width:749px) 92vw, 46vw" width="1200" height="1200" alt="Two models wearing the black Bravik oversized zip up hoodie with red tribal graphics, front and back." loading="lazy">
      </section>
      <section class="br-lux-creed br-lux-wrap" aria-labelledby="creed-title">
        <figure class="br-campaign-detail">
          <img src="/assets/img/brand/bravik-dark-details.webp" alt="Bravik black gothic shirt detail campaign, with the supplied design and construction callouts." loading="lazy">
          <figcaption><span>A closer look</span><a class="br-lux-link" href="/assets/img/brand/bravik-dark-details.webp" target="_blank" rel="noopener">View full image<span aria-hidden="true">↗</span></a></figcaption>
        </figure>
        <div data-br-reveal>
          <p class="br-lux-kicker">03 / The Bravik mindset</p>
          <h2 id="creed-title">Discipline has a signature.</h2>
          <p class="br-lux-creed__text">Bravik lives where the weight room meets the darker side of streetwear. An expression of focus, individuality, and the resolve to show up again. Wear your mindset.</p>
          <div class="br-lux-principles"><p><span>01</span>Show up.</p><p><span>02</span>Put in the work.</p><p><span>03</span>Own your identity.</p></div>
        </div>
      </section>
      <section class="br-lux-invitation br-lux-wrap" aria-labelledby="invite-title">
        <span class="br-lux-invitation__star" aria-hidden="true">✦</span>
        <p class="br-lux-kicker">Your next chapter</p>
        <h2 id="invite-title">Find your darker side.</h2>
        <p>Explore the graphics, find your color, and build a uniform that feels like you.</p>
        <a class="br-lux-button" href="${url.collection("all")}">View all pieces <span aria-hidden="true">↗</span></a>
        <a class="br-lux-invitation__join" href="#bravik-newsletter">Join the inner circle <span aria-hidden="true">↓</span></a>
      </section>
      ${reviewsHTML()}
    </div>`;
    $(".br-campaign__visual").prepend($(".announce"));  // on the home page the announcements lie over the hero image
    initHero();
    loadReviews();
    if (location.hash === "#about") $("#about").scrollIntoView({ behavior: "instant" });  // the footer link on other pages
  }

  /* ------------------------------------------------ full-screen photos: swipe, drag, arrows or keys; zoom by click, double tap, pinch, wheel or buttons */
  function openViewer(p, start, onClose) {
    const n = p.images.length, box = document.createElement("dialog");
    box.className = "viewer";
    box.setAttribute("aria-label", "Photos of " + p.title);
    box.innerHTML = `<div class="viewer__track">${p.images.map((im, i) => `<div class="viewer__slide"><img alt="${esc(p.title)}, photo ${i + 1} of ${n}" draggable="false"></div>`).join("")}</div>
      <span class="viewer__count" aria-live="polite"></span>
      <div class="viewer__zoom"><button type="button" class="viewer__btn" data-zoom="1" aria-label="Zoom in">+</button><button type="button" class="viewer__btn" data-zoom="-1" aria-label="Zoom out" aria-disabled="true">−</button></div>
      <button type="button" class="viewer__btn viewer__close" aria-label="Close">${ICON.close}</button>
      <button type="button" class="viewer__btn viewer__prev" data-go="-1" aria-label="Previous photo">←</button>
      <button type="button" class="viewer__btn viewer__next" data-go="1" aria-label="Next photo">→</button>`;
    document.body.append(box);
    const track = $(".viewer__track", box), pics = $$("img", box);
    let idx = start, want = start, drag = null, moved = false, touch = false;
    const load = (i) => {
      const el = pics[(i + n) % n], name = p.images[(i + n) % n];
      if (el.src) return;
      el.onerror = () => { el.onerror = null; el.src = img(name); };
      el.src = hasLarge(name) ? largeImg(name) : img(name);
    };
    // zoom: z.s is the scale, z.x and z.y move the photo away from the middle of the screen
    const MAX = 4, z = { s: 1, x: 0, y: 0, el: null };
    const zoomTo = (s, cx = innerWidth / 2, cy = innerHeight / 2, ease = true) => {
      const el = z.el || pics[idx], px = cx - innerWidth / 2, py = cy - innerHeight / 2;
      s = Math.max(1, Math.min(MAX, s));
      if (s < 1.02) s = 1;
      place(el, s, px - (px - z.x) * s / z.s, py - (py - z.y) * s / z.s, ease);
    };
    const place = (el, s, x, y, ease) => {
      const mx = Math.max(0, (el.offsetWidth * s - innerWidth) / 2), my = Math.max(0, (el.offsetHeight * s - innerHeight) / 2);
      Object.assign(z, { s, x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)), el: s > 1 ? el : null });
      el.style.transition = ease && !calm() ? "transform .22s ease-out" : "none";
      el.style.transform = s > 1 ? `translate(${z.x}px,${z.y}px) scale(${s})` : "";
      track.classList.toggle("is-zoomed", s > 1);
      $("[data-zoom='1']", box).setAttribute("aria-disabled", s >= MAX);
      $("[data-zoom='-1']", box).setAttribute("aria-disabled", s <= 1);
    };
    const unzoom = () => { if (z.el) place(z.el, 1, 0, 0, false); };
    const settle = (i) => { if (z.el && z.el !== pics[i]) unzoom(); idx = i; load(i); load(i + 1); load(i - 1); $(".viewer__count", box).textContent = `${i + 1} / ${n}`; };
    const calm = () => document.documentElement.classList.contains("br-motion-off");
    const go = (i, jump) => { unzoom(); const far = i < 0 || i >= n; want = (i + n) % n; load(want); track.scrollTo({ left: want * track.clientWidth, behavior: jump || far || calm() ? "instant" : "smooth" }); };
    box.showModal();
    document.documentElement.classList.add("viewer-open");
    go(start, true);
    settle(start);
    track.addEventListener("scroll", () => { const i = Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / track.clientWidth))); if (i !== idx) settle(i); });
    track.addEventListener("scrollend", () => { if (!drag) { want = idx; track.classList.remove("is-dragging"); } });
    const keep = () => go(idx, true);
    window.addEventListener("resize", keep);
    // touch screens swipe by themselves; this is the same with a mouse
    track.addEventListener("pointerdown", (e) => { moved = false; touch = e.pointerType === "touch"; if (e.pointerType === "mouse" && !e.button) drag = { x: e.clientX, y: e.clientY, left: track.scrollLeft, from: idx, pan: z.el && { x: z.x, y: z.y } }; });
    const move = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (drag.pan) {
        if (Math.hypot(dx, e.clientY - drag.y) > 6) moved = true;
        if (moved && z.el) place(z.el, z.s, drag.pan.x + dx, drag.pan.y + e.clientY - drag.y);
        return;
      }
      if (Math.abs(dx) > 6 && !moved) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = drag.left - dx;
    };
    const drop = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, from = drag.from, pan = drag.pan;
      drag = null;
      if (pan) return;
      if (moved) setTimeout(() => { if (!drag) track.classList.remove("is-dragging"); }, 600);
      if (moved) go(Math.max(0, Math.min(n - 1, from + (dx < -50 ? 1 : dx > 50 ? -1 : 0))));
    };
    // the same with fingers: two to pinch, one to move a zoomed photo, a double tap to zoom in or out
    let grip = null, tap = null;
    const hold = (t) => t.length > 1
      ? { d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }
      : t.length ? { x: t[0].clientX, y: t[0].clientY } : null;
    track.addEventListener("touchstart", (e) => {
      grip = hold(e.touches);
      if (e.touches.length > 1) { tap = null; if (e.cancelable) e.preventDefault(); } else tap = { x: grip.x, y: grip.y, at: e.timeStamp, last: tap && tap.done ? tap : null };
    }, { passive: false });
    track.addEventListener("touchmove", (e) => {
      const now = hold(e.touches), old = grip;
      if (tap && Math.hypot(now.x - tap.x, now.y - tap.y) > 10) tap = null;
      if (!(now.d || z.el) || !e.cancelable) return;
      e.preventDefault();
      grip = now;
      if (!old) return;
      if (now.d && old.d) zoomTo(z.s * now.d / old.d, old.x, old.y, false);
      if (z.el) place(z.el, z.s, z.x + now.x - old.x, z.y + now.y - old.y);
    }, { passive: false });
    track.addEventListener("touchend", (e) => {
      grip = hold(e.touches);
      if (!tap || e.touches.length) return;
      const was = tap.last;
      if (e.timeStamp - tap.at > 300 || e.target.tagName !== "IMG") { tap = null; return; }
      if (was && e.timeStamp - was.done < 350 && Math.hypot(was.x - tap.x, was.y - tap.y) < 40) {
        zoomTo(z.el ? 1 : 2.5, tap.x, tap.y);
        tap = null;
        if (e.cancelable) e.preventDefault();
      } else tap.done = e.timeStamp;
    });
    track.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      zoomTo(z.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : e.deltaMode ? 0.06 : 0.002)), e.clientX, e.clientY, false);
    }, { passive: false });
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (b) return go(want + +b.dataset.go);
      const zb = e.target.closest("[data-zoom]");
      if (zb) return zoomTo(z.s * (+zb.dataset.zoom > 0 ? 1.6 : 1 / 1.6));
      if (e.target.tagName === "IMG") { if (!moved && !touch) zoomTo(z.el ? 1 : 2.5, e.clientX, e.clientY); return; }
      if (e.target.closest(".viewer__close") || (!moved && !e.target.closest("button"))) box.close();
    });
    box.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(want + d); }
      const s = { "+": 1.6, "=": 1.6, "-": 1 / 1.6 }[e.key]; if (s && !e.ctrlKey && !e.metaKey) { e.preventDefault(); zoomTo(z.s * s); } });
    box.addEventListener("close", () => {
      window.removeEventListener("resize", keep); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", drop);
      document.documentElement.classList.remove("viewer-open");
      box.remove();
      onClose(idx);
    });
  }

  const setTiles = (current) => `<nav class="set-tiles" aria-label="Kinds of sets">${SET_GROUPS.map(([h, name, pieces]) => `<a href="${url.collection(h)}"${h === current ? ' aria-current="page"' : ""}>
      <img src="${img(BY_HANDLE[COLLECTIONS[h].products[0]].images[0])}" alt="" width="600" height="600">
      <span><strong>${name}</strong><small>${pieces}</small><small>${COLLECTIONS[h].products.length} sets</small></span></a>`).join("")}</nav>`;

  const PER_PAGE = 12;
  // Previous 1 … 4 5 6 … 8 Next
  function pagerHTML(at, pages) {
    const to = (n) => { const u = new URL(location.href); if (n > 1) u.searchParams.set("page", n); else u.searchParams.delete("page"); return esc(u.pathname + u.search); };
    const near = at === 1 ? [2, 3] : at === pages ? [at - 2, at - 1] : [at - 1, at, at + 1];
    const show = [...new Set([1, ...near, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
    const step = (n, name, arrow, cls) => n < 1 || n > pages ? `<span class="pager__step ${cls}" aria-hidden="true">${arrow}</span>` : `<a class="pager__step ${cls}" href="${to(n)}" rel="${name === "Next" ? "next" : "prev"}" aria-label="${name} page">${arrow}</a>`;
    const nums = show.map((n, i) => {
      const gap = n - (show[i - 1] || n);
      const before = gap === 2 ? `<a href="${to(n - 1)}" aria-label="Page ${n - 1}">${n - 1}</a>` : gap > 2 ? '<span class="pager__gap" aria-hidden="true">…</span>' : "";
      return before + `<a href="${to(n)}" aria-label="Page ${n}"${n === at ? ' aria-current="page"' : ""}>${n}</a>`;
    }).join("");
    return step(at - 1, "Previous", "‹ <b>Previous</b>", "pager__prev") + nums + step(at + 1, "Next", "<b>Next</b> ›", "pager__next");
  }

  function pageCollection() {
    const handle = HANDLE || params.get("handle") || "all";
    const q = HANDLE ? "" : params.get("q") || "";
    const col = COLLECTIONS[handle] || COLLECTIONS.all;
    let list = q ? searchProducts(q) : col.products.map((h) => BY_HANDLE[h]);
    const title = q ? `Search: “${esc(q)}”` : esc(col.heading || col.title);
    if (!HANDLE) document.title = (q ? "Search" : col.title) + " | Bravik";
    const STYLES = ["thorn-series", "tribal-series", "gothic-lettering", "no-gi-mma-kit"];
    const SORTS = { featured: "Featured", "price-asc": "Price, low to high", "price-desc": "Price, high to low", az: "Name, A–Z", za: "Name, Z–A" };
    const sorted = SORTS[params.get("sort")] ? params.get("sort") : "featured";
    const here = q ? "" : col.handle;
    const pick = (h) => `<option value="${h}"${h === here ? " selected" : ""}>${h === "sets" ? "All sets" : esc(COLLECTIONS[h].title)}</option>`;
    $("#main").innerHTML = `
      <div class="breadcrumbs"><span><a href="/">Home</a> &nbsp;/&nbsp; ${!q && col.parent ? `<a href="${url.collection(col.parent)}">Sets</a> &nbsp;/&nbsp; ` : ""}${q ? "Search" : esc(col.title)}</span><span class="breadcrumbs__tag">Forged in discipline</span></div>
      <div class="page br-lux">
        <div class="collection-head">
          <div><h1 class="page-title">${title}</h1></div>
          ${q ? `<div class="rte"><p>${list.length} result${list.length === 1 ? "" : "s"}.</p></div>` : ""}
        </div>
        ${!q && (col.handle === "sets" || col.parent === "sets") ? setTiles(col.handle) : ""}
        <div class="collection-tools">
          <span data-count></span>
          <label>Category <select class="select" data-category autocomplete="off">
            ${q ? '<option value="" selected disabled>Search results</option>' : ""}${["all", "shirts", "hoodies", "pants", "shorts"].map(pick).join("")}
            <optgroup label="Sets">${["sets", ...SET_GROUPS.map(([h]) => h)].map(pick).join("")}</optgroup>
            <optgroup label="Styles">${STYLES.map(pick).join("")}</optgroup>
          </select></label>
          <label>Sort by <select class="select" data-sort autocomplete="off">${Object.entries(SORTS).map(([v, name]) => `<option value="${v}"${v === sorted ? " selected" : ""}>${name}</option>`).join("")}</select></label>
        </div>
        <div class="br-lux-products" data-grid></div>
        <nav class="pager" aria-label="Pages" data-pager hidden></nav>
        ${q ? "" : `<section class="collection-more rte">${localizeLinks(col.description + (col.more || ""))}<p>Shop by style: ${STYLES.map((h) => `<a href="${url.collection(h)}">${esc(COLLECTIONS[h].title)}</a>`).join(", ")}.</p></section>`}
      </div>`;
    const grid = $("[data-grid]");
    const draw = () => {
      const s = $("[data-sort]").value;
      const l = [...list];
      if (s === "price-asc") l.sort((a, b) => a.price - b.price);
      if (s === "price-desc") l.sort((a, b) => b.price - a.price);
      if (s === "az") l.sort((a, b) => a.title.localeCompare(b.title));
      if (s === "za") l.sort((a, b) => b.title.localeCompare(a.title));
      // ?page=… in the address, so that Back, refresh and shared links keep the page
      const pages = Math.max(1, Math.ceil(l.length / PER_PAGE));
      const at = Math.min(pages, Math.max(1, parseInt(new URLSearchParams(location.search).get("page"), 10) || 1)), from = (at - 1) * PER_PAGE;
      $("[data-count]").textContent = pages > 1 ? `${from + 1}–${Math.min(l.length, from + PER_PAGE)} of ${l.length} products` : `${l.length} product${l.length === 1 ? "" : "s"}`;
      const pager = $("[data-pager]");
      pager.hidden = pages < 2;
      pager.innerHTML = pages < 2 ? "" : pagerHTML(at, pages);
      grid.innerHTML = l.length ? l.slice(from, from + PER_PAGE).map((p, i) => cardHTML(p, from + i)).join("") : `<div class="empty-state" style="grid-column:1/-1">No products found. <a href="${url.collection("all")}">View all pieces</a></div>`;
      applyFx(grid);
    };
    const sort = $("[data-sort]"), cat = $("[data-category]");
    sort.addEventListener("change", () => {
      const u = new URL(location.href);  // the address keeps the order, so Back returns to the same list
      u.searchParams.delete("page");     // a new order starts at the first page
      if (sort.value === "featured") u.searchParams.delete("sort"); else u.searchParams.set("sort", sort.value);
      history.replaceState(history.state, "", u);
      draw();
    });
    cat.addEventListener("change", () => { location.href = url.collection(cat.value) + (sort.value === "featured" ? "" : "?sort=" + sort.value); });
    window.addEventListener("pageshow", () => { cat.value = here; });  // after Back the browser would restore the other category
    draw();
  }

  function pageProduct() {
    const p = BY_HANDLE[HANDLE];
    if (!p) { $("#main").innerHTML = `<div class="page"><h1 class="page-title">Product not found</h1><p class="rte"><a href="${url.collection("all")}">Back to all pieces</a></p></div>`; return; }
    dataWithTax(p.price);
    const sel = firstOf(p);
    // ?color=…&sleeve=…&size=… opens the page on that choice (links from the Google Shopping feed)
    p.options.forEach(([name, values]) => { const v = params.get(name.toLowerCase()); if (values.includes(v)) sel[name] = v; });
    const charts = p.images.filter((i) => i.includes("size-chart"));
    const crumbType = { Shirts: ["shirts", "Shirts"], Hoodies: ["hoodies", "Hoodies"], Pants: ["pants", "Pants"], Shorts: ["shorts", "Shorts"], Sets: [p.group, p.group && COLLECTIONS[p.group].title] }[p.type];
    const optHTML = p.options.map(([name, values], oi) => {
      const isColor = /Color$/.test(name);
      const cls = isColor ? "option__list--stack" : values.length === 2 ? "option__list--two" : "option__list--grid";
      const guide = charts.length && oi === p.options.findIndex(([n]) => /Size$/.test(n));
      return `<fieldset class="option"><legend>${esc(name)}<span data-sel="${esc(name)}">${esc(sel[name])}</span></legend><div class="option__list ${cls}">
        ${values.map((v) => `<label class="opt"><input type="radio" name="opt${oi}" value="${esc(v)}" data-option="${esc(name)}"${v === sel[name] ? " checked" : ""}><span>${isColor ? `<i class="swatch-dot" style="${swatchStyle(v)}"></i>` : ""}${esc(v)}</span></label>`).join("")}
      </div>${guide ? '<button type="button" class="option__guide" data-open-guide>Size guide</button>' : ""}</fieldset>`;
    }).join("");

    const related = PRODUCTS.filter((x) => sameKind(x, p) && x.handle !== p.handle);
    const start = PRODUCTS.indexOf(p) % Math.max(1, related.length);
    const rel = related.slice(start).concat(related.slice(0, start)).slice(0, 4);

    $("#main").innerHTML = `
      <div class="breadcrumbs"><span><a href="/">Home</a> &nbsp;/&nbsp; ${p.group ? `<a href="${url.collection("sets")}">Sets</a> &nbsp;/&nbsp; ` : ""}<a href="${url.collection(crumbType[0])}">${crumbType[1]}</a></span><span class="breadcrumbs__tag">Forged in discipline</span></div>
      <div class="page">
        <div class="product">
          <div class="gallery">
            <div class="gallery__main">
              <button type="button" class="gallery__open" data-open-viewer aria-label="Open the photo full screen"><img srcset="${srcset(p.images[0])}" sizes="(max-width: 1000px) 100vw, 54vw" src="${img(p.images[0])}" alt="${esc(p.title)}" data-main-img></button>
              <button type="button" class="gallery__nav gallery__nav--prev" data-step="-1" aria-label="Previous image">←</button>
              <button type="button" class="gallery__nav gallery__nav--next" data-step="1" aria-label="Next image">→</button>
            </div>
            <div class="gallery__thumbs" role="list">${p.images.map((im, i) => `<button type="button" role="listitem" data-thumb="${i}" aria-label="Show image ${i + 1}" aria-current="${!i}"><img src="${img(im)}" alt="" loading="lazy"></button>`).join("")}</div>
          </div>
          <div class="product__panel">
            <h1 class="product__title">${esc(p.title)}</h1>
            <div class="price-row"><span class="price">${priceHTML(p.price)}</span></div>
            <div data-delivery>${deliveryHTML(p)}</div>
            <p class="bravik-fx-note" hidden></p>
            <form data-product-form>
              ${optHTML}
              <div class="buy-row">
                <div class="qty"><button type="button" data-qty="-1" aria-label="Decrease quantity">−</button><input type="number" value="1" min="1" max="99" data-qty-input aria-label="Quantity"><button type="button" data-qty="1" aria-label="Increase quantity">+</button></div>
                <button type="submit" class="btn">Add to cart</button>
              </div>
              <button type="button" class="btn btn--block btn--buy" data-buy-now>Buy it now</button>
            </form>
            <div class="accordion">
              <details open><summary>Product details</summary><div class="rte">${localizeLinks(p.body)}</div></details>
              <details data-size-guide><summary>Size guide</summary><div class="rte size-charts">${charts.map((c) => `<img src="${img(c)}" alt="Size chart" loading="lazy">`).join("")}<p>Measurements are in centimeters.</p></div></details>
              <details><summary>Shipping &amp; returns</summary><div class="rte"><p>Orders ship internationally with tracking. The delivery time and cost for your country are shown above and confirmed at checkout. 14-day returns on unworn items — see our <a href="/policies/shipping-policy/">shipping policy</a> and <a href="/policies/refund-policy/">refund policy</a>.</p></div></details>
            </div>
          </div>
        </div>
        <section class="related br-lux"><h2>You may also like</h2><div class="br-lux-products">${rel.map((p, i) => cardHTML(p, i)).join("")}</div></section>
      </div>
      ${reviewsHTML()}`;
    loadReviews(p.handle);

    let idx = 0;
    const main = $("[data-main-img]");
    const show = (i) => {
      idx = (i + p.images.length) % p.images.length;
      main.srcset = srcset(p.images[idx]);
      main.src = img(p.images[idx]);
      $$("[data-thumb]").forEach((t, j) => t.setAttribute("aria-current", String(j === idx)));
      const t = $$("[data-thumb]")[idx], box = $(".gallery__thumbs");
      if (t && box) box.scrollTo({ left: t.offsetLeft - box.offsetLeft - box.clientWidth / 2 + t.clientWidth / 2, behavior: "smooth" });
    };
    const showImage = (name) => { const i = p.images.indexOf(name); if (i >= 0) show(i); };
    if (API) liveDeliveryTimes().then((t) => { $("[data-delivery]").innerHTML = deliveryHTML(p, t); applyFx($("[data-delivery]")); }).catch(() => {});
    $$("[data-thumb]").forEach((t) => t.addEventListener("click", () => show(+t.dataset.thumb)));
    $$("[data-step]").forEach((b) => b.addEventListener("click", () => show(idx + +b.dataset.step)));
    main.addEventListener("error", () => main.removeAttribute("srcset"));
    $("[data-open-viewer]").addEventListener("click", () => openViewer(p, idx, (i) => { show(i); $("[data-open-viewer]").focus({ preventScroll: true }); }));
    if (p.type !== "Sets") showImage(variantImage(p, sel));

    const form = $("[data-product-form]");
    $("[data-open-guide]")?.addEventListener("click", () => {
      const box = $("[data-size-guide]");
      box.open = true;
      box.scrollIntoView({ behavior: document.documentElement.classList.contains("br-motion-off") ? "instant" : "smooth" });
      $("summary", box).focus({ preventScroll: true });
    });
    form.addEventListener("change", (e) => {
      const name = e.target.dataset.option;
      if (!name) return;
      sel[name] = e.target.value;
      $(`[data-sel="${CSS.escape(name)}"]`).textContent = e.target.value;
      const im = variantImage(p, sel, name);
      if (im) showImage(im);
    });
    const qtyInput = $("[data-qty-input]");
    $$("[data-qty]").forEach((b) => b.addEventListener("click", () => { qtyInput.value = Math.max(1, Math.min(99, (+qtyInput.value || 1) + +b.dataset.qty)); }));
    const qty = () => Math.max(1, Math.min(99, parseInt(qtyInput.value, 10) || 1));
    form.addEventListener("submit", (e) => { e.preventDefault(); cart.add(p.handle, { ...sel }, qty()); toast("Added to cart"); window.BRAVIK_openCart(); });
    $("[data-buy-now]").addEventListener("click", () => checkout([{ handle: p.handle, options: { ...sel }, qty: qty() }], true));
  }

  function pageContact() {
    $("#main").innerHTML = `
      <div class="page">
        <div class="contact">
          <div>
            <p class="br-lux-kicker">Contact Us</p>
            <h1 class="page-title">BRAVIK customer support</h1>
            <div class="rte">
              <p>Email: <a href="mailto:${CFG.email}">${CFG.email}</a><br>Instagram: <a href="${CFG.instagram}" target="_blank" rel="noopener">${CFG.instagramHandle}</a></p>
              <p>For help with orders, tracking, returns, exchanges, or sizing, email us with your order number where relevant. We aim to respond within 24 business hours.</p>
              <p>Operating hours: Monday – Saturday, 04:00 – 13:00 GMT.</p>
              <p><b>Store policies</b><br><a href="/policies/refund-policy/">Refund Policy</a><br><a href="/policies/privacy-policy/">Privacy Policy</a><br><a href="/policies/terms-of-service/">Terms</a></p>
            </div>
          </div>
          <form data-contact-form>
            <label class="field">Name<input name="name" autocomplete="name" required></label>
            <label class="field">Email<input name="email" type="email" autocomplete="email" required></label>
            <label class="field">Order number (optional)<input name="order"></label>
            <label class="field">Message<textarea name="message" required></textarea></label>
            <button type="submit" class="btn">Send</button>
          </form>
        </div>
      </div>`;
    $("[data-contact-form]").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const body = `Name: ${f.name.value}\nEmail: ${f.email.value}\nOrder number: ${f.order.value || "-"}\n\n${f.message.value}`;
      location.href = `mailto:${CFG.email}?subject=${encodeURIComponent("Customer support — " + f.name.value)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ------------------------------------------------ checkout (details → backend → Whop) */
  const API = ((CFG.api && CFG.api.baseUrl) || "").replace(/\/$/, "");
  const LAST_ORDER_KEY = "bravik-last-order";
  const COUNTRY_CODES = "AF AX AL DZ AD AO AI AG AR AM AW AC AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR IO VG BN BG BF BI KH CM CA CV BQ KY CF TD CL CN CX CC CO KM CG CD CK CR HR CW CY CZ CI DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GT GG GN GW GY HT HN HK HU IS IN ID IQ IE IM IL IT JM JP JE JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MQ MR MU YT MX MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK NO OM PK PS PA PG PY PE PH PN PL PT QA RO RU RW RE WS SM SA SN RS SC SL SG SX SK SI SB SO ZA GS KR SS ES LK BL SH KN LC MF PM VC SD SR SJ SE CH ST TW TJ TZ TH TL TG TK TO TT TA TN TM TC TV TR UM UG UA AE GB US UY UZ VU VA VE VN WF EH YE ZM ZW".split(" ");
  const FIELD_INFO = {
    email: ["Email", "email", "email"], phone: ["Phone number", "tel", "tel"], name: ["Full name", "text", "name"],
    country: ["Country", "", "country"], province: ["Province / State", "text", "address-level1"],
    city: ["City", "text", "address-level2"], address: ["Address", "text", "street-address"],
    zip: ["Zip / Postal code", "text", "postal-code"], tax_number: ["Tax number (optional)", "text", "off"],
  };
  const DEFAULT_REQUIRED = ["name", "email", "phone", "country", "city", "address"];
  const api = async (path, opts) => {
    const r = await fetch(API + path, Object.assign({ headers: { "Content-Type": "application/json" } }, opts));
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const d = data.detail;
      throw new Error(typeof d === "string" ? d : Array.isArray(d) ? d.map((x) => x.msg).join(", ") : "Something went wrong (" + r.status + ")");
    }
    return data;
  };
  const cents = (c) => money(c / 100);

  function pageCheckout() {
    document.title = "Checkout | Bravik";
    let items = cart.items;
    if (params.get("buy") === "now") {
      try { items = JSON.parse(sessionStorage.getItem(BUY_NOW_KEY) || "[]").filter((i) => BY_HANDLE[i.handle]); } catch (e) { items = []; }
    }
    if (!items.length) {
      $("#main").innerHTML = `<div class="page"><h1 class="page-title">Checkout</h1><p class="rte">Your cart is empty.</p><a class="btn btn--ghost" href="/collections/all/">Continue shopping</a></div>`;
      return;
    }
    const subtotal = items.reduce((a, i) => a + BY_HANDLE[i.handle].price * i.qty, 0);
    let names;
    try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
    const countryName = (c) => { try { return (names && names.of(c)) || c; } catch (e) { return c; } };
    const countries = COUNTRY_CODES.filter(delivered).map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
    const guess = detectCountry();
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem("bravik-checkout-details") || "{}"); } catch (e) {}

    const field = (key, required) => {
      const [label, type, auto] = FIELD_INFO[key];
      const req = required.includes(key);
      const lab = esc(label.replace(" (optional)", "")) + (req ? ' <span class="req" aria-hidden="true">*</span>' : key === "tax_number" ? "" : ' <span class="opt">(optional)</span>');
      const val = esc(saved[key] || "");
      if (key === "country") {
        const sel = saved.country || guess;
        return `<label class="field field--country"><span>${lab}</span><select name="country" autocomplete="country" ${req ? "required" : ""}><option value="">Select your country</option>${countries.map(([c, n]) => `<option value="${c}"${c === sel ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>`;
      }
      if (key === "tax_number") return `<label class="field"><span>${esc("Tax number")} <span class="opt">(optional)</span></span><input name="tax_number" autocomplete="off" value="${val}"></label>`;
      return `<label class="field field--${key}"><span>${lab}</span><input name="${key}" type="${type}" autocomplete="${auto}" value="${val}" ${req ? "required" : ""}${key === "address" ? ' placeholder="House / flat number, street, area"' : ""}></label>`;
    };

    const render = (required) => {
      $("#main").innerHTML = `
        <div class="page checkout">
          <form class="checkout__form" data-checkout-form novalidate>
            <p class="br-lux-kicker">Checkout</p>
            <h1 class="page-title">Delivery details</h1>
            <p class="checkout__lead">We need these details to make and deliver your order. Fields marked <span class="req">*</span> are required.</p>
            <fieldset><legend>Contact</legend><div class="checkout__grid">${field("email", required)}${field("phone", required)}</div></fieldset>
            <fieldset><legend>Delivery address</legend>
              <div class="checkout__grid">${field("name", required)}${field("country", required)}${field("province", required)}${field("city", required)}</div>
              ${field("address", required)}
              <div class="checkout__grid">${field("zip", required)}${field("tax_number", required)}</div>
            </fieldset>
            <fieldset><legend>Delivery</legend><div class="ship-methods" data-ship-methods><p class="muted">Choose your country to see delivery charges.</p></div></fieldset>
            <p class="checkout__error" data-checkout-error role="alert" hidden></p>
            <button type="submit" class="btn btn--block" data-pay>${API ? "Continue to payment" : "Send order"}</button>
            <p class="checkout__note">${API ? "You’ll pay securely on Whop. Prices are in USD." : "Online payment is not open yet — your order will be emailed to us and we’ll confirm the delivery charge and payment with you."}</p>
          </form>
          <aside class="checkout__summary" aria-label="Order summary">
            <h2>Your order</h2>
            ${items.map((it) => {
              const p = BY_HANDLE[it.handle];
              return `<div class="sum-line"><span class="sum-line__img"><img src="${img(lineImage(it))}" alt="" loading="lazy"><b>${it.qty}</b></span>
                <div><p class="sum-line__title">${esc(p.title)}</p><p class="sum-line__meta">${Object.entries(it.options).map(([k, v]) => esc(k) + ": " + esc(v)).join(" · ")}</p></div>
                <span data-sum-line="${p.price * it.qty}">${money(p.price * it.qty)}</span></div>`;
            }).join("")}
            <div class="sum-row"><span>Subtotal</span><span data-sum-subtotal>${money(subtotal)}</span></div>
            <div class="sum-row"><span>Delivery</span><span data-sum-ship>—</span></div>
            <div class="sum-row" data-sum-tax-row hidden><span data-sum-tax-label></span><span data-sum-tax></span></div>
            <div class="sum-row sum-row--total"><span>Total</span><strong data-sum-total>${money(subtotal)}</strong></div>
            <p class="sum-note" data-sum-tax-note hidden></p>
          </aside>
        </div>`;
      applyFx($("#main"));
      wire(required);
    };

    function wire(required) {
      const form = $("[data-checkout-form]");
      const err = $("[data-checkout-error]");
      const showErr = (m) => { err.textContent = m; err.hidden = !m; if (m) err.scrollIntoView({ block: "center", behavior: "smooth" }); };
      let quote = null;
      // VAT-included prices, like the rest of the site, for the country chosen in the form
      const included = (pct) => (CFG.taxDisplay === "included" && pct) || 0;
      function showItems(pct) {
        $$("[data-sum-line]").forEach((el) => (el.innerHTML = money(withTax(+el.dataset.sumLine, pct))));
        $("[data-sum-subtotal]").innerHTML = money(withTax(quote ? quote.subtotal_cents / 100 : subtotal, pct));
      }
      // Delivery is the rest of the total, so that the lines always add up to what Whop charges
      const deliveryCents = (m, pct) => pct ? m.total_cents + m.tax_cents - Math.round(withTax(quote.subtotal_cents / 100, pct) * 100) : m.price_cents;

      async function refreshShipping() {
        const box = $("[data-ship-methods]");
        const country = form.country.value;
        quote = null;
        $("[data-sum-ship]").textContent = "—";
        const pct = included(TAX.percent[country]);
        showItems(pct);
        $("[data-sum-total]").innerHTML = money(withTax(subtotal, pct));
        applyFx($(".checkout__summary"));
        $("[data-sum-tax-row]").hidden = $("[data-sum-tax-note]").hidden = true;
        if (!country) { box.innerHTML = `<p class="muted">Choose your country to see delivery charges.</p>`; return; }
        if (!API) { box.innerHTML = `<p class="muted">Delivery to ${esc(countryName(country))}: charge confirmed by email.</p>`; return; }
        box.innerHTML = `<p class="muted">Loading delivery options…</p>`;
        try {
          const q = await api("/api/store/quote", { method: "POST", body: JSON.stringify({ country, items: items.map(({ handle, options, qty }) => ({ handle, options, qty })) }) });
          if (form.country.value !== country) return;   // a late reply for a country no longer chosen
          quote = q;
          const inc = included((q.tax || {}).percent);
          box.innerHTML = quote.methods.map((m, i) => `<label class="ship-method"><input type="radio" name="shipping_method" value="${esc(m.code)}"${i ? "" : " checked"}>
              <span><b>${esc(m.name)}</b><small>${esc(m.days)}</small>${m.extra_cents ? `<small>Includes ${money(withTax(m.extra_cents / 100, inc))} for hoodies, sets and oversized pants</small>` : ""}</span><span>${m.price_cents ? cents(deliveryCents(m, inc)) : "Free"}</span></label>`).join("");
          applyFx(box);
          updateTotals();
          showErr("");
        } catch (e) { if (form.country.value === country) box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; }
      }
      function updateTotals() {
        if (!quote) return;
        const code = (form.querySelector("[name=shipping_method]:checked") || {}).value;
        const m = quote.methods.find((x) => x.code === code) || quote.methods[0];
        const inc = included((quote.tax || {}).percent);
        showItems(inc);
        $("[data-sum-ship]").innerHTML = m.price_cents ? cents(deliveryCents(m, inc)) : "Free";
        // VAT is shown here but charged by Whop, on top of the order total
        const tax = quote.tax || {}, note = $("[data-sum-tax-note]");
        $("[data-sum-tax-row]").hidden = !m.tax_cents || !!inc;
        $("[data-sum-tax-label]").textContent = `VAT (${tax.percent}%)`;
        $("[data-sum-tax]").innerHTML = cents(m.tax_cents || 0);
        if (inc) note.innerHTML = `Includes ${cents(m.tax_cents)} VAT (${tax.percent}%). The payment page may list VAT separately; the total is the same.`;
        else note.textContent = m.tax_cents ? "VAT is collected at payment. The payment page shows the final amount."
          : tax.varies ? "Sales tax may be added at payment, depending on your state." : "";
        note.hidden = !note.textContent;
        $("[data-sum-total]").innerHTML = cents(m.total_cents + (m.tax_cents || 0));
        applyFx($(".checkout__summary"));
      }
      form.country.addEventListener("change", refreshShipping);
      form.addEventListener("change", (e) => { if (e.target.name === "shipping_method") updateTotals(); });
      refreshShipping();

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        showErr("");
        const data = Object.fromEntries(Object.keys(FIELD_INFO).map((k) => [k, (form[k] && form[k].value || "").trim()]));
        const missing = required.filter((k) => !data[k]).map((k) => FIELD_INFO[k][0].toLowerCase());
        if (missing.length) { showErr("Please enter your " + missing.join(", ") + "."); const first = required.find((k) => !data[k]); form[first] && form[first].focus(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { showErr("Please enter a valid email address."); form.email.focus(); return; }
        try { localStorage.setItem("bravik-checkout-details", JSON.stringify(data)); } catch (e2) {}
        const { email, ...customer } = data;

        if (!API) {   // no backend yet: email the full order with every detail
          const lines = items.map((it, i) => { const p = BY_HANDLE[it.handle]; return `${i + 1}. ${p.title}\n   ${Object.entries(it.options).map(([k, v]) => k + ": " + v).join(", ")}\n   Qty: ${it.qty} × ${usd(p.price)} = ${usd(p.price * it.qty)}`; }).join("\n\n");
          const det = Object.entries(FIELD_INFO).map(([k, [label]]) => `${label.replace(" (optional)", "")}: ${k === "country" ? countryName(data[k]) : data[k] || "-"}`).join("\n");
          const body = `Hi Bravik,\n\nI would like to place this order:\n\n${lines}\n\nSubtotal: ${usd(subtotal)} USD (+ delivery)\n\nMy details:\n${det}\n\nThank you!`;
          location.href = `mailto:${CFG.email}?subject=${encodeURIComponent("New order — " + data.name)}&body=${encodeURIComponent(body)}`;
          return;
        }
        const btn = $("[data-pay]");
        btn.disabled = true; btn.textContent = "Placing order…";
        try {
          const shipping_method = (form.querySelector("[name=shipping_method]:checked") || {}).value || null;
          const o = await api("/api/store/orders", { method: "POST", body: JSON.stringify({ email, customer, shipping_method, items: items.map(({ handle, options, qty }) => ({ handle, options, qty })) }) });
          try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ number: o.number, email })); } catch (e3) {}
          if (params.get("buy") === "now") sessionStorage.removeItem(BUY_NOW_KEY); else { cart.items = []; cart.save(); }
          location.href = o.checkout_url || "/order.html?order=" + encodeURIComponent(o.number);
        } catch (ex) {
          showErr(ex.message);
          btn.disabled = false; btn.textContent = "Continue to payment";
        }
      });
    }

    render(DEFAULT_REQUIRED);
    if (API) api("/api/store/checkout-config").then((c) => { if (c.required && c.required.join() !== DEFAULT_REQUIRED.join()) render(c.required); }).catch(() => {});
  }

  /* Order page — Whop sends the customer here after paying (order.html?order=BRV-1001). */
  function pageOrder() {
    document.title = "Your order | Bravik";
    const number = params.get("order") || "";
    let last = {};
    try { last = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || "{}"); } catch (e) {}
    const shell = (inner) => { $("#main").innerHTML = `<div class="page order-page"><p class="br-lux-kicker">Order ${esc(number)}</p>${inner}</div>`; applyFx($("#main")); };
    const help = `<p class="rte">Questions? Email <a href="mailto:${CFG.email}">${CFG.email}</a> with your order number.</p><a class="btn btn--ghost" href="/collections/all/">Continue shopping</a>`;
    if (!API || !number) { shell(`<h1 class="page-title">Thank you</h1><p class="rte">We’ve received your order. A confirmation will follow by email.</p>${help}`); return; }
    if (last.number !== number) {   // opened from an email or on another device: ask for the order's email
      shell(`<h1 class="page-title">See your order</h1><p class="rte">Enter the email address you ordered with.</p>
        <form class="review-form" data-order-email><label class="field">Email<input type="email" name="email" required autocomplete="email"></label><p class="form-note" data-note role="alert" hidden></p><button class="btn" type="submit">Continue</button></form>${help}`);
      $("[data-order-email]").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = e.target.email.value.trim(), note = $("[data-note]"), btn = $("button", e.target);
        btn.disabled = true; note.hidden = true;
        api(`/api/store/orders/${encodeURIComponent(number)}?email=${encodeURIComponent(email)}`).then(() => {
          try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify({ number, email })); location.reload(); } catch (e2) { note.textContent = "Please allow this site to store data in your browser, then try again."; note.hidden = false; btn.disabled = false; }
        }).catch((err) => { note.textContent = err.message === "Order not found" ? "We couldn’t find this order with that email." : "Something went wrong. Please try again."; note.hidden = false; btn.disabled = false; });
      });
      return;
    }
    shell(`<h1 class="page-title">Checking your payment…</h1>`);
    let tries = 0;
    const check = () => api(`/api/store/orders/${encodeURIComponent(number)}?email=${encodeURIComponent(last.email)}`).then((o) => {
      if (o.payment_status === "paid" && o.tracking_number) {
        const link = /^https?:\/\//i.test(o.tracking_url || "") ? o.tracking_url : "";
        shell(`<h1 class="page-title">Your order is on its way</h1><p class="rte">Order <b>${esc(o.number)}</b> has shipped.<br>Tracking number: <b>${esc(o.tracking_number)}</b>${link ? `<br><a href="${esc(link)}" target="_blank" rel="noopener">Track your parcel</a>` : ""}</p><p class="rte">Tracking can take 1–3 days to show updates after dispatch.</p><div id="review" data-order-reviews></div>${help}`);
        orderReviews(number, last.email);
      } else if (o.payment_status === "paid") {
        shell(`<h1 class="page-title">Thank you — payment received</h1><p class="rte">Your order <b>${esc(o.number)}</b> is confirmed and being prepared. Order total: ${cents(o.total_cents)} (including delivery ${o.shipping_cents ? cents(o.shipping_cents) : "free"}, before any VAT or sales tax). A confirmation is on its way to your email, and we’ll email your tracking number as soon as it ships.</p>${help}`);
      } else if (o.status === "cancelled") {
        shell(`<h1 class="page-title">Order cancelled</h1><p class="rte">This order was not paid in time and has been cancelled. You can place it again from your cart.</p>${help}`);
      } else if (++tries < 6) {
        setTimeout(check, 2500);   // Whop's confirmation can take a few seconds
      } else {
        shell(`<h1 class="page-title">Payment not confirmed yet</h1><p class="rte">We haven’t received the payment for <b>${esc(o.number)}</b> yet.${o.checkout_url ? ` If you didn’t finish paying, <a href="${esc(o.checkout_url)}">continue to payment</a>.` : ""} If you did pay, it will show here shortly.</p>${help}`);
      }
    }).catch(() => shell(`<h1 class="page-title">Thank you</h1><p class="rte">We’ve received your order <b>${esc(number)}</b>.</p>${help}`));
    check();
  }

  /* "Review this item": one form per product in a shipped order. */
  function orderReviews(number, email) {
    const box = $("[data-order-reviews]"), path = `/api/store/orders/${encodeURIComponent(number)}/reviews`;
    api(`${path}?email=${encodeURIComponent(email)}`).then((d) => {
      if (!d.can_review || !d.items.length) return;
      box.innerHTML = `<h2 class="review-title">Review your items</h2><p class="rte">Got your parcel? Tell others how it fits and feels. The name you choose and your country are shown with your review.</p>` + d.items.map((it, n) => `
        <div class="review-item" data-item="${n}">
          ${it.image_url ? `<img src="${esc(it.image_url)}" alt="" loading="lazy">` : ""}
          <div><h3>${esc(it.title)}</h3><div data-body>${it.review_status
            ? `<p class="review-done"><span class="br-reviews__stars">${stars(it.rating)}</span><br>${esc(it.body)}</p><p class="form-note">Thank you for your review.</p>`
            : `<button type="button" class="btn btn--ghost" data-open>Review this item</button>`}</div></div>
        </div>`).join("");
      $$("[data-open]", box).forEach((b) => b.addEventListener("click", () => {
        const wrap = b.closest("[data-item]"), n = wrap.dataset.item, it = d.items[n], body = $("[data-body]", wrap);
        body.innerHTML = `<form class="review-form">
            <fieldset class="review-stars"><legend>Your rating</legend><div>${[5, 4, 3, 2, 1].map((v) => `<input type="radio" id="s${n}-${v}" name="rating" value="${v}" required><label for="s${n}-${v}" title="${v} out of 5"><span class="visually-hidden">${v} out of 5 stars</span>★</label>`).join("")}</div></fieldset>
            <label class="field">Your review<textarea name="body" required minlength="5" maxlength="1500" placeholder="Fit, fabric, print…"></textarea></label>
            <label class="field">Name shown<input name="name" maxlength="40" required value="${esc(d.name)}"></label>
            <p class="form-note" data-note role="alert" hidden></p>
            <button class="btn" type="submit">Send review</button></form>`;
        const form = $("form", body);
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const f = new FormData(form), btn = $("button", form), note = $("[data-note]", form);
          btn.disabled = true; note.hidden = true;
          api(path, { method: "POST", body: JSON.stringify({ email, handle: it.handle, rating: Number(f.get("rating")), body: f.get("body"), name: f.get("name") }) })
            .then(() => { body.innerHTML = `<p class="rte" role="status">Thank you! Your review will appear on the site once we’ve checked it.</p>`; })
            .catch((err) => { note.textContent = err.message; note.hidden = false; btn.disabled = false; });
        });
      }));
      if (location.hash === "#review") box.scrollIntoView();
    }).catch(() => {});
  }

  function pagePolicy() {
    const key = HANDLE;   // the pages are written by tools/build_seo.py
    const pol = window.BRAVIK_POLICIES[key];
    if (!pol) { location.replace("/policies/refund-policy/"); return; }
    document.title = pol.title + " | Bravik";
    $("#main").innerHTML = `<div class="page" style="max-width:860px;margin:0 auto"><h1 class="page-title" style="margin-bottom:28px">${esc(pol.title)}</h1><div class="rte">${pol.html}</div></div>`;
    if (key === "shipping-policy" && API) liveDeliveryTimes().then(policyTimes).catch(() => {});
  }

  /* The shipping policy's list of times, rebuilt from the times in use: one line per range, soonest first. */
  function policyTimes(times) {
    const head = $$("#main .rte h2").find((h) => /delivery times/i.test(h.textContent));
    let list = head;
    while (list && list.tagName !== "UL") list = list.nextElementSibling;
    if (!list) return;
    const names = new Intl.DisplayNames(["en"], { type: "region" }), groups = {};
    Object.entries(times.countries).forEach(([code, days]) => (groups[days] = groups[days] || []).push(names.of(code)));
    const nums = (d) => d.match(/\d+/g).map(Number);
    const rows = Object.entries(groups).sort(([a], [b]) => nums(a)[0] - nums(b)[0] || nums(a).pop() - nums(b).pop());
    if (times.default) rows.push([times.default, ["All other countries we deliver to"]]);
    list.innerHTML = rows.map(([days, c]) => `<li><p><b>${esc(c.sort().join(", "))}:</b> ${esc(days.replace("-", "–"))}</p></li>`).join("");
  }

  /* ------------------------------------------------ visit counter (no cookies) */
  function countVisit() {
    const url = ((CFG.stats && CFG.stats.url) || "").replace(/\/$/, "");
    if (!url || navigator.webdriver || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
    let path = location.pathname.replace(/^\/bravik-store(?=\/)/, "") || "/";
    // same names as before the /products/… addresses, so the admin's page totals carry on
    if (page === "policy") path = "/policy.html";
    else if (HANDLE) path = `/${page}.html?handle=${encodeURIComponent(HANDLE)}`;
    let ref = "";
    try { const r = new URL(document.referrer); if (r.host !== location.host) ref = r.hostname; } catch (e) {}
    const body = JSON.stringify({ path, ref });
    try {
      // text/plain keeps it a simple request; sendBeacon still delivers if the visitor leaves the page
      if (!(navigator.sendBeacon && navigator.sendBeacon(url + "/api/store/visit", new Blob([body], { type: "text/plain" }))))
        fetch(url + "/api/store/visit", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
    } catch (e) {}
    // "Live now" in the admin: check in once a minute while this page is on screen
    const ping = () => { if (document.visibilityState === "visible") { try { navigator.sendBeacon(url + "/api/store/visit/ping", new Blob(["{}"], { type: "text/plain" })); } catch (e) {} } };
    setInterval(ping, 60000);
    document.addEventListener("visibilitychange", ping);
  }

  /* ------------------------------------------------ boot */
  const page = document.body.dataset.page;
  renderLayout(page);
  ({ home: pageHome, collection: pageCollection, product: pageProduct, contact: pageContact, policy: pagePolicy, checkout: pageCheckout, order: pageOrder }[page] || (() => {}))();
  initReveal();
  initFx();
  countVisit();
})();
