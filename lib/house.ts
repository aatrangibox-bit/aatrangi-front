/** Shop room id stays `worship` so filters and old links keep working. */
export const AANGAN = "Aangan";

export const HOUSE_ROOMS = [
  "gifts",
  "her",
  "him",
  "couples",
  "home",
  "worship",
  "aesthetic",
  "quirky",
  "gadgets",
  "party",
  "trending"
] as const;

export const COUNTER_FINDS = [
  "mesmerising-jasmine-luxury-incense-sticks",
  "crafted-bliss-luxury-gift-pack-with-handmade-incense-sticks-flower-ceramic-diffusor-aroma-essential-oil-laddoo-candles",
  "couple-lamp",
  "hawan-kund-flower-based-luxury-sambrani-dhoop-cups"
] as const;

export const HOME_AISLES = ["office-organizer"] as const;

export const WORSHIP_AISLES = [
  "incense-sticks",
  "bamboo-less-incense",
  "incense-cones",
  "hawan-kund",
  "worship-gifting",
  "worship-bestsellers"
] as const;

export const HOUSE_WHATSAPP = {
  e164: "918448861083",
  pretty: "+91 84488 61083",
  href: `https://wa.me/918448861083?text=${encodeURIComponent("Hello Aatrangi — I have a question about a find.")}`,
  giftHref: `https://wa.me/918448861083?text=${encodeURIComponent(
    "Hello Aatrangi — we would like a quote from the catalogue."
  )}`
};
