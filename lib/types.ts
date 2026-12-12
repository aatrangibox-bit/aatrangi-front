export type VendorMark = {
  id: string;
  name: string;
  city?: string | null;
  tagline?: string | null;
};

export type Vendor = VendorMark & {
  story: string;
  since: string;
  image: string;
  specialties: string[];
  findCount: number;
};

export type Product = {
  id: string;
  name: string;
  shortDesc: string;
  description: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  sold: number;
  createdAt: string;
  badge: string | null;
  categories: string[];
  forWho: string[];
  occasions: string[];
  tags: string[];
  image: string;
  gallery: string[];
  features: string[];
  specs: Record<string, string>;
  perfectFor: string[];
  vendor?: VendorMark | null;
};

export type Category = {
  id: string;
  label: string;
  emoji: string;
  image: string;
  blurb: string;
};

export type GiftPerson = { id: string; label: string; text: string; image: string };
export type Occasion = { id: string; label: string; image: string; featured?: boolean };
export type PriceBand = { id: string; label: string; max: number | null; min: number };
export type Review = { name: string; city: string; stars: number; text: string };

export type CartItem = { id: string; qty: number };
