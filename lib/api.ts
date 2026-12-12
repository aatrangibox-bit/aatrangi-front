import type { Category, GiftPerson, Occasion, PriceBand, Product, Review, Vendor } from "./types";

export type AuthUser = { id: string; name: string; email: string; phone?: string | null };

export type HouseAddress = {
  id: string;
  label: string;
  name: string;
  phone?: string | null;
  address: string;
  address2?: string | null;
  city: string;
  state?: string | null;
  pin: string;
  country: string;
  isDefault: boolean;
};

export type StoreMeta = {
  announcement: string;
  freeShippingAt: number;
  shippingFee: number;
  tagline: string;
  inrPerSgd?: number;
};

export type OrderLine = { id?: string | null; name: string; qty: number; price?: number; lineTotal?: number };

export type Order = {
  id: string;
  total: number;
  subtotal?: number;
  shipping?: number;
  status: string;
  created_at: string;
  name?: string;
  email?: string;
  phone?: string | null;
  address?: string | null;
  address2?: string | null;
  city?: string | null;
  state?: string | null;
  pin?: string | null;
  country?: string | null;
  shippingMethod?: string;
  paymentMethod?: string;
  lines: OrderLine[];
};

function apiBase() {
  if (typeof window === "undefined") {
    return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  }
  return "";
}

function authHeader(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("aatrangi_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function readError(res: Response, path: string) {
  const data = await res.json().catch(() => ({}));
  throw new Error((data as { error?: string }).error || `API ${path} failed`);
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, { cache: "no-store", headers: authHeader() });
  if (!res.ok) await readError(res, path);
  return res.json();
}

async function send<T>(path: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    method,
    headers: { ...authHeader(), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Request failed");
  return data as T;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  return send<T>(path, "POST", body);
}

async function patch<T>(path: string, body: unknown): Promise<T> {
  return send<T>(path, "PATCH", body);
}

async function del<T>(path: string): Promise<T> {
  return send<T>(path, "DELETE");
}

export const api = {
  health: () => get<{ ok: boolean; db: boolean; prisma: boolean }>("/api/health"),
  meta: () => get<StoreMeta>("/api/meta"),
  products: (params: Record<string, string | number | undefined> = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") q.set(k, String(v));
    });
    const suffix = q.toString() ? `?${q}` : "";
    return get<{ count: number; page: number; pages: number; limit: number; products: Product[] }>(`/api/products${suffix}`);
  },
  product: (id: string) =>
    get<{ product: Product; related: Product[]; keeperFinds?: Product[]; reviews: Review[] }>(
      `/api/products/${id}`
    ),
  vendors: () => get<{ vendors: Vendor[] }>("/api/vendors"),
  vendor: (id: string) =>
    get<{ vendor: Vendor; count: number; page: number; pages: number; limit: number; products: Product[] }>(
      `/api/vendors/${id}`
    ),
  categories: () => get<Category[]>("/api/categories"),
  giftPersons: () => get<GiftPerson[]>("/api/gift-persons"),
  occasions: () => get<Occasion[]>("/api/occasions"),
  priceBands: () => get<PriceBand[]>("/api/price-bands"),
  reviews: () => get<Review[]>("/api/reviews"),
  newsletter: (email: string) => post<{ ok: boolean; message: string }>("/api/newsletter", { email }),
  contact: (body: { name: string; email: string; message: string }) =>
    post<{ ok: boolean; message: string }>("/api/contact", body),
  checkout: (body: Record<string, unknown>) =>
    post<{ ok: boolean; order: { id: string; total: number; subtotal: number; shipping: number; status: string } }>(
      "/api/checkout",
      body
    ),
  track: (id: string) =>
    get<{ found: boolean; note?: string; status?: string; order?: Order }>(`/api/track/${encodeURIComponent(id)}`),
  register: (body: { name: string; email: string; password: string }) =>
    post<{ ok: boolean; token: string; user: AuthUser }>("/api/auth/register", body),
  login: (body: { email: string; password: string }) =>
    post<{ ok: boolean; token: string; user: AuthUser }>("/api/auth/login", body),
  me: () => get<{ user: AuthUser }>("/api/auth/me"),
  updateMe: (body: { name: string; email: string; phone?: string }) =>
    patch<{ ok: boolean; user: AuthUser }>("/api/auth/me", body),
  changePassword: (body: { current: string; next: string }) =>
    post<{ ok: boolean; message: string }>("/api/auth/password", body),
  forgotPassword: (email: string) =>
    post<{ ok: boolean; message: string }>("/api/auth/forgot-password", { email }),
  peekReset: (token: string) =>
    get<{ ok: boolean; emailHint: string }>(`/api/auth/reset/${encodeURIComponent(token)}`),
  resetPassword: (body: { token: string; password: string }) =>
    post<{ ok: boolean; message: string }>("/api/auth/reset-password", body),
  myOrders: () => get<{ orders: Order[] }>("/api/orders/mine"),
  cancelOrder: (id: string) =>
    post<{ ok: boolean; order: Order }>(`/api/orders/${encodeURIComponent(id)}/cancel`, {}),
  addresses: () => get<{ addresses: HouseAddress[] }>("/api/addresses"),
  createAddress: (body: Omit<HouseAddress, "id">) =>
    post<{ ok: boolean; address: HouseAddress }>("/api/addresses", body),
  updateAddress: (id: string, body: Omit<HouseAddress, "id">) =>
    patch<{ ok: boolean; address: HouseAddress }>(`/api/addresses/${id}`, body),
  defaultAddress: (id: string) =>
    post<{ ok: boolean; address: HouseAddress }>(`/api/addresses/${id}/default`, {}),
  deleteAddress: (id: string) => del<{ ok: boolean }>(`/api/addresses/${id}`)
};

import { formatMoney } from "./money";

export function shippingCost(
  subtotal: number,
  meta: Pick<StoreMeta, "freeShippingAt" | "shippingFee">,
  method: "standard" | "express" = "standard"
) {
  if (subtotal <= 0) return 0;
  if (method === "express") return 149;
  return subtotal >= meta.freeShippingAt ? 0 : meta.shippingFee;
}

export function inr(n: number) {
  return formatMoney(n, "INR");
}

export function discount(price: number, original: number) {
  if (!original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function stars(rating: number) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}
