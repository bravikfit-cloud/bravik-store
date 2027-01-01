/* ------------------------------------------------------------------
   BRAVIK site settings — edit this file to change store-wide details.
   ------------------------------------------------------------------ */
window.BRAVIK_CONFIG = {
  storeName: "Bravik",
  email: "bravik.fit@gmail.com",
  instagram: "https://www.instagram.com/bravikofficial/",
  instagramHandle: "@bravikofficial",
  address: "50-B, Zaman Villas, Bahawalpur, Punjab 63100, Pakistan",
  baseCurrency: "USD",

  // VAT next to prices for visitors in the EU and UK (Whop adds it at payment):
  //   "breakdown"  $24.99 + 20% VAT, with the total "incl. VAT" under it
  //   "included"   only the total, "incl. VAT"
  taxDisplay: "included",

  // Announcement bar slides (rotates like the Shopify header).
  // {country} and {days} are filled in for the visitor; "otherwise" shows when their country isn't known or isn't delivered to.
  announcements: [
    { text: "Tracked delivery to {country} in {days} days", otherwise: "Tracked shipping on every order", href: "/policies/shipping-policy/" },
    { text: "Buy the set and save", href: "/collections/sets/" },
    { text: "14-day returns on unworn items", href: "/policies/refund-policy/" },
    { text: "Secure checkout · 3D Secure supported", href: "" }
  ],

  /* ---------------- CHECKOUT ----------------
     "Check out" opens checkout.html, where the customer enters their
     delivery details. The order is then saved by the Bravik backend, which
     adds the delivery charge and sends the customer to Whop to pay.

     api.baseUrl = the address of the hosted backend, e.g.
       "https://api.bravik.fit"  (no trailing slash)
     While it is empty, the checkout still collects every detail but sends
     the order to you by email instead (no online payment).
     On your own computer (localhost) the local backend is used automatically. */
  api: {
    baseUrl: "https://bravik-backend.onrender.com"
  },

  /* ---------------- VISIT COUNTER ----------------
     Each page view is counted by the Bravik backend for the admin dashboard
     ("Visitors by day"). No cookies, and no personal details are kept.
     Leave url empty to turn counting off. */
  stats: {
    url: "https://bravik-backend.onrender.com"
  }
};
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { window.BRAVIK_CONFIG.api.baseUrl = "http://127.0.0.1:8000"; window.BRAVIK_CONFIG.stats.url = "http://127.0.0.1:8000"; }
