export type CatalogueFind = {
  id: string;
  sku: string;
  title: string;
  short: string;
  features: string[];
  priceLabel: string;
};

export const HOUSE_CATALOGUE = {
  file: "/catalogues/aatrangi-catalogue.pdf",
  art: "/images/brand/aatrangi-intro.jpg",
  kicker: "Stay weird. Stay Aatrangi.",
  title: "A little different. A lot more you.",
  lede: "A placeholder sheet. Swap names, photos, and copy as real finds arrive.",
  note: "Prices and details here are placeholders. Bulk, sleeves, and delivery — ask the house."
} as const;

export const CATALOGUE_PILLARS = [
  "Unique products",
  "Perfect for gifting",
  "Stylish & aesthetic",
  "Quirky & fun",
  "Made for you"
] as const;

export const PLACEHOLDER_FINDS: CatalogueFind[] = Array.from({ length: 8 }, (_, i) => ({
  id: `placeholder-0${i + 1}`,
  sku: `AAT-0${i + 1}`,
  title: "Product name",
  short: "A short description of this find goes here. Replace this line.",
  features: ["What's in the box", "A second detail", "A third detail"],
  priceLabel: "Price TBA"
}));

export function catalogueSpreads(finds: CatalogueFind[] = PLACEHOLDER_FINDS) {
  const pages: { left: CatalogueFind; right: CatalogueFind | null }[] = [];
  for (let i = 0; i < finds.length; i += 2) {
    pages.push({ left: finds[i], right: finds[i + 1] || null });
  }
  return pages;
}
