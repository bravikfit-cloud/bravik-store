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

  // Announcement bar slides (rotates like the Shopify header).
  announcements: [
    { text: "25% OFF ON ALL ITEMS", href: "collection.html?handle=all" },
    { text: "BRAVIK - FORGED IN DISCIPLINE", href: "" }
  ],

  /* ---------------- CHECKOUT ----------------
     Until a payment gateway is connected, "Check out" and "Buy it now"
     open a pre-filled order email to the address above.

     To connect Whop later, set whop.enabled to true and either:
       • checkoutUrl  — one Whop checkout link used for every order, or
       • products     — a Whop checkout link per product handle, e.g.
           "bravik-shirt-01-thorn-crest": "https://whop.com/checkout/plan_XXXX"
     The cart contents are appended to the link as ?metadata[...] so you
     can see the chosen colours and sizes in Whop.                      */
  whop: {
    enabled: false,
    checkoutUrl: "",
    products: {}
  }
};
