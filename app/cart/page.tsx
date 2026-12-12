"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, discount, shippingCost, type StoreMeta } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { PageHeader } from "@/components/PageHeader";
import { HouseAsk } from "@/components/HouseAsk";
import { KeeperMark } from "@/components/KeeperMark";

const FALLBACK_META: StoreMeta = {
  announcement: "",
  freeShippingAt: 999,
  shippingFee: 79,
  tagline: "Stay Weird. Stay Aatrangi."
};

const TILT = ["-7deg", "5deg", "-3deg", "6deg"];

export default function CartPage() {
  const { cart, setQty, remove, moveToWish, moveToCart, wish, cartCount } = useStore();
  const { money } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<StoreMeta>(FALLBACK_META);
  const [ready, setReady] = useState(false);
  const [ask, setAsk] = useState<{ title: string; note: string; confirmLabel: string; run: () => void } | null>(null);

  useEffect(() => {
    Promise.all([api.products(), api.meta()])
      .then(([p, m]) => {
        setProducts(p.products);
        setMeta(m);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const lines = cart
    .map((row) => {
      const product = products.find((p) => p.id === row.id);
      return product ? { ...row, product, line: product.price * row.qty, mrp: product.originalPrice * row.qty } : null;
    })
    .filter(Boolean) as { id: string; qty: number; product: Product; line: number; mrp: number }[];
  const missing = cart.filter((row) => !products.some((p) => p.id === row.id));
  const subtotal = lines.reduce((n, l) => n + l.line, 0);
  const saved = Math.max(0, lines.reduce((n, l) => n + l.mrp, 0) - subtotal);
  const shipping = shippingCost(subtotal, meta);
  const total = subtotal + shipping;
  const away = Math.max(0, meta.freeShippingAt - subtotal);
  const shipPct = Math.min(100, Math.round((subtotal / meta.freeShippingAt) * 100));
  const shelf: Product[] = [];
  for (const id of wish) {
    if (shelf.length >= 6) break;
    const product = products.find((p) => p.id === id);
    if (product && !cart.some((c) => c.id === product.id)) shelf.push(product);
  }
  const waiting = !ready && cart.length > 0;

  function askOffTable(id: string, name: string) {
    setAsk({
      title: "Take this off the table?",
      note: `${name} leaves the packing table. You can pack it again from the stall.`,
      confirmLabel: "Take it off",
      run: () => remove(id)
    });
  }

  function askDropMissing() {
    setAsk({
      title: "Drop the leftover finds?",
      note: "These IDs left the catalog. We’ll take them out of this browser bag.",
      confirmLabel: "Drop them",
      run: () => missing.forEach((row) => remove(row.id))
    });
  }

  return (
    <div className="page-wrap pb-16">
      <PageHeader
        extra={
          lines.length > 0 ? (
            <div className="flex items-end gap-4">
              <div className="flex pr-3">
                {lines.slice(0, 4).map((l, i) => (
                  <img
                    key={l.id}
                    src={l.product.image}
                    alt=""
                    className="h-16 w-16 border border-plum object-cover shadow-[3px_3px_0_#f6c445] sm:h-[4.5rem] sm:w-[4.5rem]"
                    style={{ marginLeft: i ? "-1.1rem" : 0, transform: `rotate(${TILT[i]})` }}
                  />
                ))}
              </div>
              <span className="stamp mb-1">{cartCount} in bag</span>
            </div>
          ) : null
        }
      >
        <p className="kicker">The packing table</p>
        <h1 className="mb-2 text-4xl sm:text-5xl">Your bag</h1>
        <span className="wavy" aria-hidden="true" />
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/65">
          {ready && lines.length
            ? `${lines.length} find${lines.length === 1 ? "" : "s"} · ${cartCount} piece${cartCount === 1 ? "" : "s"} on the table. Wrap them, or keep hunting.`
            : "This is where the house lays the finds out — polaroids, a bill, a little mustard tape."}
        </p>
      </PageHeader>

      {waiting ? (
        <p className="mt-10 font-[family-name:var(--font-caveat)] text-2xl text-plum">Laying the table…</p>
      ) : lines.length === 0 ? (
        <EmptyBag missing={missing} onDropMissing={askDropMissing} shelf={shelf} onPull={moveToCart} />
      ) : (
        <>
          {missing.length > 0 && (
            <div className="form-note form-note-error mt-8 max-w-xl">
              <span className="zz zz-sm zz-coral" aria-hidden="true" />
              <span className="stamp">hold on</span>
              <p className="form-note-text">A find in this bag left the catalog. Drop it so the table stays honest.</p>
              <button className="btn-blob btn-ghost mt-1" onClick={askDropMissing}>
                Drop missing finds
              </button>
            </div>
          )}

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,340px)]">
            <ol className="grid gap-5">
              {lines.map((l, i) => {
                const off = discount(l.product.price, l.product.originalPrice);
                return (
                  <li key={l.id}>
                    <article className="old-frame overflow-hidden">
                      <span className={`zz ${i % 2 ? "zz-coral" : ""}`} aria-hidden="true" />
                      <div className="grid gap-4 p-4 sm:grid-cols-[148px_minmax(0,1fr)] sm:p-5">
                        <Link href={`/product/${l.id}`} className="polaroid relative block overflow-hidden">
                          {l.product.badge && <span className="stamp absolute top-2 left-2 z-10">{l.product.badge}</span>}
                          <img src={l.product.image} alt={l.product.name} className="aspect-square w-full object-cover" />
                        </Link>
                        <div className="flex min-w-0 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <span className="stamp">{String(i + 1).padStart(2, "0")}</span>
                              <h2 className="mt-2 text-2xl leading-snug sm:text-[1.7rem]">
                                <Link href={`/product/${l.id}`}>{l.product.name}</Link>
                              </h2>
                              <KeeperMark vendor={l.product.vendor} className="mt-1" />
                              <p className="mt-1 text-sm leading-relaxed text-ink/60">{l.product.shortDesc}</p>
                            </div>
                            <p className="shrink-0 text-right">
                              <b className="block font-[family-name:var(--font-caveat)] text-3xl font-bold leading-none text-plum">{money(l.line)}</b>
                              {l.qty > 1 && <span className="text-xs text-ink/45">{money(l.product.price)} each</span>}
                            </p>
                          </div>
                          <p className="mt-3 flex flex-wrap items-baseline gap-2">
                            <strong className="text-plum">{money(l.product.price)}</strong>
                            {off > 0 && (
                              <>
                                <s className="text-sm text-ink/35">{money(l.product.originalPrice)}</s>
                                <span className="font-[family-name:var(--font-caveat)] text-lg text-green">{off}% off</span>
                              </>
                            )}
                          </p>
                          <div className="mt-4 flex flex-wrap items-center gap-4">
                            <div className="bag-qty" role="group" aria-label={`Quantity for ${l.product.name}`}>
                              <button type="button" aria-label="Fewer" onClick={() => (l.qty <= 1 ? askOffTable(l.id, l.product.name) : setQty(l.id, l.qty - 1))}>−</button>
                              <span>{l.qty}</span>
                              <button type="button" aria-label="More" onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                            </div>
                            <button type="button" className="font-[family-name:var(--font-caveat)] text-lg text-plum underline decoration-mustard underline-offset-4" onClick={() => moveToWish(l.id)}>
                              Save for later
                            </button>
                            <button type="button" className="font-[family-name:var(--font-caveat)] text-lg text-coral underline decoration-coral/50 underline-offset-4" onClick={() => askOffTable(l.id, l.product.name)}>
                              Take off the table
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>

            <aside className="bag-slip sticky top-24 h-max overflow-hidden">
              <span className="zz zz-plum" aria-hidden="true" />
              <div className="p-5 sm:p-6">
                <span className="stamp">tally</span>
                <h2 className="mt-3 text-3xl">The house bill</h2>
                <p className="mt-2 font-[family-name:var(--font-caveat)] text-xl leading-snug text-plum/80">
                  {away > 0 ? `${money(away)} more and shipping is on the house.` : "Free standard shipping unlocked."}
                </p>
                <div className="bag-ship mt-3" aria-hidden="true">
                  <div className="bag-ship-fill" style={{ width: `${shipPct}%` }} />
                </div>
                <p className="mt-1 text-xs text-ink/50">Free above {money(meta.freeShippingAt)} · else {money(meta.shippingFee)}</p>
                <div className="mt-4 border-t border-dashed border-plum/35 pt-3 text-sm">
                  <SlipRow k="Finds" v={`${lines.length}`} />
                  <SlipRow k="Subtotal" v={money(subtotal)} />
                  {saved > 0 && <SlipRow k="You saved" v={`− ${money(saved)}`} />}
                  <SlipRow k="Shipping" v={shipping ? money(shipping) : "Free"} />
                  <div className="mt-2 flex items-baseline justify-between border-t border-plum/20 pt-2">
                    <span className="font-hand text-xl text-plum">To pay</span>
                    <span className="font-[family-name:var(--font-caveat)] text-3xl font-bold text-plum">{money(total)}</span>
                  </div>
                </div>
                <Link href="/checkout" className="btn-blob btn-plum btn-block mt-5">
                  Pack and checkout
                </Link>
                <Link href="/shop" className="btn-blob btn-ghost btn-block mt-2">
                  Keep hunting
                </Link>
                <p className="mt-3 text-center text-xs text-ink/45">Demo bag — nothing ships, nothing charges.</p>
              </div>
            </aside>
          </div>

          {shelf.length > 0 && <Shelf items={shelf} onPull={moveToCart} />}
        </>
      )}
      {ask && (
        <HouseAsk
          title={ask.title}
          note={ask.note}
          confirmLabel={ask.confirmLabel}
          onConfirm={() => { ask.run(); setAsk(null); }}
          onCancel={() => setAsk(null)}
        />
      )}
    </div>
  );
}

function EmptyBag({
  missing,
  onDropMissing,
  shelf,
  onPull
}: {
  missing: { id: string }[];
  onDropMissing: () => void;
  shelf: Product[];
  onPull: (id: string) => void;
}) {
  return (
    <div className="mt-10">
      <div className="old-frame mx-auto max-w-xl overflow-hidden p-8 text-center sm:p-10">
        <span className="zz zz-coral" aria-hidden="true" />
        <span className="stamp">empty</span>
        <p className="mt-5 font-[family-name:var(--font-caveat)] text-3xl text-plum">The table is bare.</p>
        <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ink/60">
          No polaroids, no bill. Pick a curious find and we’ll lay it out here.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-blob btn-plum">Find something Aatrangi</Link>
          <Link href="/wishlist" className="btn-blob btn-ghost">See saved finds</Link>
        </div>
      </div>
      {missing.length > 0 && (
        <p className="mx-auto mt-4 max-w-xl text-center text-sm text-ink/55">
          A leftover ID is still in this browser.{" "}
          <button className="underline decoration-mustard underline-offset-4" onClick={onDropMissing}>Drop it</button>
        </p>
      )}
      {shelf.length > 0 && <Shelf items={shelf} onPull={onPull} />}
    </div>
  );
}

function Shelf({ items, onPull }: { items: Product[]; onPull: (id: string) => void }) {
  const { money } = useCurrency();
  return (
    <section className="mt-12">
      <p className="kicker">Waiting on the shelf</p>
      <h2 className="text-3xl">Saved finds, ready to pack</h2>
      <span className="wavy" aria-hidden="true" />
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <li key={p.id} className="old-frame flex gap-3 overflow-hidden p-3">
            <Link href={`/product/${p.id}`} className="shrink-0">
              <img src={p.image} alt="" className="h-20 w-20 object-cover ring-1 ring-plum/20" />
            </Link>
            <div className="min-w-0 flex-1">
              <h3 className="font-hand truncate text-xl leading-snug text-plum">
                <Link href={`/product/${p.id}`}>{p.name}</Link>
              </h3>
              <p className="text-sm font-bold text-plum">{money(p.price)}</p>
              <button type="button" className="mt-1 font-[family-name:var(--font-caveat)] text-lg text-coral underline decoration-mustard underline-offset-4" onClick={() => onPull(p.id)}>
                Pull onto the table
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SlipRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 py-1.5">
      <span className="text-ink/65">{k}</span>
      <span className="font-semibold text-plum">{v}</span>
    </div>
  );
}
