"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, shippingCost, type StoreMeta } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { HouseAsk } from "@/components/HouseAsk";
import { KeeperMark } from "@/components/KeeperMark";

const FALLBACK_META: StoreMeta = {
  announcement: "",
  freeShippingAt: 999,
  shippingFee: 79,
  tagline: "Stay Weird. Stay Aatrangi."
};

export function CartPeek({ onClose }: { onClose: () => void }) {
  const { cart, setQty, remove, moveToWish, cartCount } = useStore();
  const { money } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<StoreMeta>(FALLBACK_META);
  const [ask, setAsk] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    Promise.all([api.products(), api.meta()])
      .then(([p, m]) => {
        setProducts(p.products);
        setMeta(m);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const lines = cart
    .map((row) => {
      const product = products.find((p) => p.id === row.id);
      return product ? { ...row, product, line: product.price * row.qty } : null;
    })
    .filter(Boolean) as { id: string; qty: number; product: Product; line: number }[];
  const subtotal = lines.reduce((n, l) => n + l.line, 0);
  const shipping = shippingCost(subtotal, meta);
  const total = subtotal + shipping;
  const away = Math.max(0, meta.freeShippingAt - subtotal);

  return (
    <>
      <button type="button" className="cart-peek-scrim" aria-label="Close bag peek" onClick={onClose} />
      <div className="cart-peek" role="dialog" aria-label="Bag peek">
        <span className="cart-peek-clip" aria-hidden="true" />
        <span className="zz" aria-hidden="true" />
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="stamp">peek</span>
              <h2 className="mt-2 text-2xl">On the table</h2>
              <p className="font-[family-name:var(--font-caveat)] text-lg leading-snug text-plum/75">
                {cartCount ? `${cartCount} piece${cartCount === 1 ? "" : "s"} waiting to be packed.` : "Nothing packed yet."}
              </p>
            </div>
            <button type="button" className="grid h-8 w-8 place-items-center border border-plum text-plum" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>

          {lines.length === 0 ? (
            <div className="mt-4 border border-dashed border-plum/30 bg-cream px-4 py-6 text-center">
              <p className="font-[family-name:var(--font-caveat)] text-2xl text-plum">The table is bare.</p>
              <Link href="/shop" onClick={onClose} className="btn-blob btn-plum mt-3">
                Find something
              </Link>
            </div>
          ) : (
            <>
              <ul className="cart-peek-list mt-3">
                {lines.map((l) => (
                  <li key={l.id} className="cart-peek-row">
                    <Link href={`/product/${l.id}`} onClick={onClose} className="shrink-0">
                      <img src={l.product.image} alt="" className="h-14 w-14 border border-plum/25 object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${l.id}`} onClick={onClose} className="font-hand block truncate text-lg leading-snug text-plum">
                        {l.product.name}
                      </Link>
                      <KeeperMark vendor={l.product.vendor} />
                      <p className="text-sm font-semibold text-plum">{money(l.line)}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <div className="bag-qty bag-qty-sm" role="group" aria-label={`Quantity for ${l.product.name}`}>
                          <button type="button" aria-label="Fewer" onClick={() => (l.qty <= 1 ? setAsk({ id: l.id, name: l.product.name }) : setQty(l.id, l.qty - 1))}>−</button>
                          <span>{l.qty}</span>
                          <button type="button" aria-label="More" onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                        </div>
                        <button type="button" className="font-[family-name:var(--font-caveat)] text-base text-plum underline decoration-mustard underline-offset-2" onClick={() => moveToWish(l.id)}>
                          Save
                        </button>
                        <button type="button" className="font-[family-name:var(--font-caveat)] text-base text-coral underline decoration-coral/40 underline-offset-2" onClick={() => setAsk({ id: l.id, name: l.product.name })}>
                          Off
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-[family-name:var(--font-caveat)] text-lg text-plum">
                {away > 0 ? `${money(away)} more for free shipping.` : "Free shipping unlocked."}
              </p>
              <div className="mt-2 flex items-baseline justify-between border-t border-dashed border-plum/30 pt-2">
                <span className="text-sm text-ink/60">To pay</span>
                <strong className="font-[family-name:var(--font-caveat)] text-2xl text-plum">{money(total)}</strong>
              </div>
              <div className="mt-3 grid gap-2">
                <Link href="/checkout" onClick={onClose} className="btn-blob btn-plum btn-block">
                  Pack and checkout
                </Link>
                <Link href="/cart" onClick={onClose} className="btn-blob btn-ghost btn-block">
                  Open the table
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
      {ask && (
        <HouseAsk
          title="Take this off the table?"
          note={`${ask.name} leaves the packing slip. You can pack it again from the stall.`}
          confirmLabel="Take it off"
          onConfirm={() => { remove(ask.id); setAsk(null); }}
          onCancel={() => setAsk(null)}
        />
      )}
    </>
  );
}
