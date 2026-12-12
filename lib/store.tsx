"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "./types";

type Toast = { id: number; text: string };

type Store = {
  cart: CartItem[];
  wish: string[];
  viewed: string[];
  toast: (text: string) => void;
  toasts: Toast[];
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  toggleWish: (id: string) => void;
  moveToWish: (id: string) => void;
  moveToCart: (id: string) => void;
  packSaved: (ids: string[]) => void;
  view: (id: string) => void;
  cartCount: number;
};

const Ctx = createContext<Store | null>(null);
const KEYS = { cart: "aatrangi_cart", wish: "aatrangi_wishlist", viewed: "aatrangi_viewed" };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wish, setWish] = useState<string[]>([]);
  const [viewed, setViewed] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCart(read(KEYS.cart, []));
    setWish(read(KEYS.wish, []));
    setViewed(read(KEYS.viewed, []));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEYS.cart, JSON.stringify(cart));
    localStorage.setItem(KEYS.wish, JSON.stringify(wish));
    localStorage.setItem(KEYS.viewed, JSON.stringify(viewed));
  }, [cart, wish, viewed, ready]);

  const toast = (text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  };

  const value = useMemo<Store>(
    () => ({
      cart,
      wish,
      viewed,
      toasts,
      toast,
      add: (id, qty = 1) => {
        setCart((c) => {
          const row = c.find((i) => i.id === id);
          return row ? c.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) : [...c, { id, qty }];
        });
        toast("✦ Added to your Aatrangi bag!");
      },
      setQty: (id, qty) => setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i))),
      remove: (id) => setCart((c) => c.filter((i) => i.id !== id)),
      clear: () => setCart([]),
      toggleWish: (id) =>
        setWish((w) => {
          const on = w.includes(id);
          toast(on ? "Removed from wishlist" : "✦ Saved to your wishlist");
          return on ? w.filter((x) => x !== id) : [id, ...w];
        }),
      moveToWish: (id) => {
        setWish((w) => (w.includes(id) ? w : [id, ...w]));
        setCart((c) => c.filter((i) => i.id !== id));
        toast("Moved to wishlist");
      },
      moveToCart: (id) => {
        setCart((c) => {
          const row = c.find((i) => i.id === id);
          return row ? c.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)) : [...c, { id, qty: 1 }];
        });
        setWish((w) => w.filter((x) => x !== id));
        toast("✦ Added to your Aatrangi bag!");
      },
      packSaved: (ids) => {
        if (!ids.length) return;
        setCart((c) => {
          let next = c;
          for (const id of ids) {
            const row = next.find((i) => i.id === id);
            next = row ? next.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)) : [...next, { id, qty: 1 }];
          }
          return next;
        });
        setWish((w) => w.filter((id) => !ids.includes(id)));
        toast(ids.length === 1 ? "✦ Added to your Aatrangi bag!" : `✦ ${ids.length} finds packed into the bag`);
      },
      view: (id) =>
        setViewed((v) => (v[0] === id ? v : [id, ...v.filter((x) => x !== id)].slice(0, 8))),
      cartCount: cart.reduce((n, i) => n + i.qty, 0)
    }),
    [cart, wish, viewed, toasts]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="house-toast">
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used in StoreProvider");
  return ctx;
}
