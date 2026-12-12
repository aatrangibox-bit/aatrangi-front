"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { discount, stars, api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { PageHeader } from "@/components/PageHeader";
import { HouseAsk } from "@/components/HouseAsk";
import { KeeperMark } from "@/components/KeeperMark";

const TILT = ["-8deg", "6deg", "-3deg", "5deg"];

export default function WishlistPage() {
  const { wish, cart, moveToCart, packSaved, toggleWish } = useStore();
  const { money } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [ready, setReady] = useState(false);
  const [ask, setAsk] = useState<{ title: string; note: string; confirmLabel: string; run: () => void } | null>(null);

  useEffect(() => {
    api.products().then((r) => setProducts(r.products)).catch(() => {}).finally(() => setReady(true));
  }, []);

  const items: Product[] = [];
  for (const id of wish) {
    const product = products.find((p) => p.id === id);
    if (product) items.push(product);
  }
  const missing = wish.filter((id) => !products.some((p) => p.id === id));
  const packedIds = new Set(cart.map((c) => c.id));
  const unpacked = items.filter((p) => !packedIds.has(p.id));
  const waiting = !ready && wish.length > 0;
  const value = items.reduce((n, p) => n + p.price, 0);
  const saved = items.reduce((n, p) => n + Math.max(0, p.originalPrice - p.price), 0);

  function askUnpin(id: string, name: string) {
    setAsk({
      title: "Unpin this find?",
      note: `${name} leaves the keepsake wall. You can pin it again from the stall.`,
      confirmLabel: "Unpin it",
      run: () => toggleWish(id)
    });
  }

  function askDropMissing() {
    setAsk({
      title: "Drop the leftover pins?",
      note: "These IDs left the catalog. We’ll take them off this browser wall.",
      confirmLabel: "Drop them",
      run: () => missing.forEach((id) => toggleWish(id))
    });
  }

  return (
    <div className="page-wrap pb-16">
      <PageHeader
        extra={
          items.length > 0 ? (
            <div className="flex items-end gap-4">
              <div className="flex pr-3">
                {items.slice(0, 4).map((p, i) => (
                  <img
                    key={p.id}
                    src={p.image}
                    alt=""
                    className="h-16 w-16 border border-plum object-cover shadow-[3px_3px_0_#ff6b5a] sm:h-[4.5rem] sm:w-[4.5rem]"
                    style={{ marginLeft: i ? "-1.1rem" : 0, transform: `rotate(${TILT[i]})` }}
                  />
                ))}
              </div>
              <span className="stamp mb-1">{items.length} kept</span>
            </div>
          ) : null
        }
      >
        <p className="kicker">Kept close</p>
        <h1 className="mb-2 text-4xl sm:text-5xl">Wishlist</h1>
        <span className="wavy" aria-hidden="true" />
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/65">
          {items.length
            ? `${items.length} find${items.length === 1 ? "" : "s"} pinned to the keepsake wall. Pack one, pack the lot, or leave them winking.`
            : "A scrapbook of the things that winked at you — polaroids on the wall, not a shopping grid."}
        </p>
      </PageHeader>

      {waiting ? (
        <p className="mt-10 font-[family-name:var(--font-caveat)] text-2xl text-plum">Pinning the wall…</p>
      ) : items.length === 0 ? (
        <EmptyWall
          missing={missing}
          onDropMissing={askDropMissing}
        />
      ) : (
        <>
          {ready && missing.length > 0 && (
            <div className="form-note form-note-error mt-8 max-w-xl">
              <span className="zz zz-sm zz-coral" aria-hidden="true" />
              <span className="stamp">hold on</span>
              <p className="form-note-text">A pin on this wall left the catalog. Unpin it so the scrapbook stays honest.</p>
              <button className="btn-blob btn-ghost mt-1" onClick={askDropMissing}>
                Drop missing pins
              </button>
            </div>
          )}

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(260px,320px)]">
            <div className="wish-wall">
              {items.map((p, i) =>
                i === 0 ? (
                  <FeaturedCard
                    key={p.id}
                    product={p}
                    onTable={packedIds.has(p.id)}
                    onPack={() => moveToCart(p.id)}
                    onUnpin={() => askUnpin(p.id, p.name)}
                  />
                ) : (
                  <PinCard
                    key={p.id}
                    product={p}
                    onTable={packedIds.has(p.id)}
                    onPack={() => moveToCart(p.id)}
                    onUnpin={() => askUnpin(p.id, p.name)}
                  />
                )
              )}
            </div>

            <aside className="wish-note sticky top-24 h-max overflow-hidden">
              <span className="zz zz-coral" aria-hidden="true" />
              <div className="p-5 sm:p-6">
                <span className="stamp">kept</span>
                <h2 className="mt-3 text-3xl">The keepsake box</h2>
                <p className="mt-2 font-[family-name:var(--font-caveat)] text-xl leading-snug text-plum/80">
                  {unpacked.length
                    ? `${unpacked.length} still waiting to be packed.`
                    : "Every pin is already on the packing table."}
                </p>
                <div className="mt-4 border-t border-dashed border-plum/30 pt-3 text-sm">
                  <div className="flex justify-between py-1.5">
                    <span className="text-ink/65">Pinned</span>
                    <span className="font-semibold text-plum">{items.length}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-ink/65">If you packed them</span>
                    <span className="font-semibold text-plum">{money(value)}</span>
                  </div>
                  {saved > 0 && (
                    <div className="flex justify-between py-1.5">
                      <span className="text-ink/65">House prices save</span>
                      <span className="font-semibold text-green">− {money(saved)}</span>
                    </div>
                  )}
                </div>
                {unpacked.length > 0 && (
                  <button
                    type="button"
                    className="btn-blob btn-plum btn-block mt-5"
                    onClick={() => packSaved(unpacked.map((p) => p.id))}
                  >
                    Pack the lot
                  </button>
                )}
                <Link href="/cart" className="btn-blob btn-ghost btn-block mt-2">
                  See the bag
                </Link>
                <Link href="/shop" className="mt-3 block text-center font-[family-name:var(--font-caveat)] text-lg text-plum underline decoration-mustard underline-offset-4">
                  Keep hunting
                </Link>
              </div>
            </aside>
          </div>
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

function FeaturedCard({
  product: p,
  onTable,
  onPack,
  onUnpin
}: {
  product: Product;
  onTable: boolean;
  onPack: () => void;
  onUnpin: () => void;
}) {
  const { money } = useCurrency();
  const off = discount(p.price, p.originalPrice);
  const tags = [...p.forWho, ...p.occasions].slice(0, 3);
  return (
    <article className="wish-featured old-frame overflow-hidden">
      <span className="zz zz-coral" aria-hidden="true" />
      <div className="grid sm:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]">
        <Link href={`/product/${p.id}`} className="relative block overflow-hidden bg-cream-2">
          {p.badge && <span className="stamp absolute top-3 left-3 z-10">{p.badge}</span>}
          <span className="stamp absolute top-3 right-3 z-10">latest wink</span>
          <img src={p.image} alt={p.name} className="aspect-square w-full object-cover sm:aspect-auto sm:h-full sm:min-h-[280px]" />
        </Link>
        <div className="flex flex-col p-5 sm:p-6">
          <h2 className="text-3xl leading-snug">
            <Link href={`/product/${p.id}`}>{p.name}</Link>
          </h2>
          <KeeperMark vendor={p.vendor} className="mt-1" />
          <p className="mt-2 text-sm leading-relaxed text-ink/65">{p.shortDesc}</p>
          <p className="mt-2 text-sm text-mustard">{stars(p.rating)} <span className="text-ink/40">({p.reviewCount})</span></p>
          {tags.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="stamp">{prettyTag(t)}</span>
              ))}
            </p>
          )}
          <p className="mt-4 flex flex-wrap items-baseline gap-2">
            <strong className="font-[family-name:var(--font-caveat)] text-3xl text-plum">{money(p.price)}</strong>
            {off > 0 && (
              <>
                <s className="text-sm text-ink/35">{money(p.originalPrice)}</s>
                <span className="font-[family-name:var(--font-caveat)] text-lg text-green">{off}% off</span>
              </>
            )}
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-5">
            {onTable ? (
              <Link href="/cart" className="btn-blob btn-ghost">On the table</Link>
            ) : (
              <button type="button" className="btn-blob btn-plum" onClick={onPack}>Pack this</button>
            )}
            <button type="button" className="btn-blob btn-ghost" onClick={onUnpin}>Unpin</button>
          </div>
        </div>
      </div>
    </article>
  );
}

function PinCard({
  product: p,
  onTable,
  onPack,
  onUnpin
}: {
  product: Product;
  onTable: boolean;
  onPack: () => void;
  onUnpin: () => void;
}) {
  const { money } = useCurrency();
  const off = discount(p.price, p.originalPrice);
  return (
    <article className="wish-polaroid">
      <button type="button" className="wish-unpin" aria-label={`Unpin ${p.name}`} onClick={onUnpin}>
        ❤
      </button>
      <Link href={`/product/${p.id}`} className="block">
        {p.badge && <span className="stamp absolute top-4 left-3 z-10">{p.badge}</span>}
        <img src={p.image} alt={p.name} className="aspect-square w-full object-cover" />
      </Link>
      <div className="px-3 pt-3 pb-4">
        <h3 className="font-hand text-[1.3rem] leading-snug text-plum">
          <Link href={`/product/${p.id}`}>{p.name}</Link>
        </h3>
        <KeeperMark vendor={p.vendor} className="mt-0.5" />
        <p className="mt-1 flex flex-wrap items-baseline gap-2">
          <strong className="text-plum">{money(p.price)}</strong>
          {off > 0 && <s className="text-sm text-ink/35">{money(p.originalPrice)}</s>}
        </p>
        {onTable ? (
          <Link href="/cart" className="mt-2 inline-block font-[family-name:var(--font-caveat)] text-lg text-plum underline decoration-mustard underline-offset-4">
            Already packed
          </Link>
        ) : (
          <button type="button" className="mt-2 font-[family-name:var(--font-caveat)] text-lg text-coral underline decoration-mustard underline-offset-4" onClick={onPack}>
            Pack this
          </button>
        )}
      </div>
    </article>
  );
}

function prettyTag(id: string) {
  const map: Record<string, string> = {
    her: "for her",
    him: "for him",
    couples: "couples",
    mom: "for mom",
    dad: "for dad",
    bestie: "bestie",
    "just-because": "just because"
  };
  return map[id] || id.replace(/-/g, " ");
}

function EmptyWall({ missing, onDropMissing }: { missing: string[]; onDropMissing: () => void }) {
  return (
    <div className="mt-10">
      <div className="old-frame mx-auto max-w-xl overflow-hidden p-8 text-center sm:p-10">
        <span className="zz zz-coral" aria-hidden="true" />
        <span className="stamp">empty</span>
        <p className="mt-5 font-[family-name:var(--font-caveat)] text-3xl text-plum">The wall is blank.</p>
        <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ink/60">
          Nothing pinned yet. Tap the heart on a find and it will hang here, slightly crooked, like a good scrapbook.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn-blob btn-plum">Find something that winks</Link>
          <Link href="/cart" className="btn-blob btn-ghost">See the bag</Link>
        </div>
      </div>
      {missing.length > 0 && (
        <p className="mx-auto mt-4 max-w-xl text-center text-sm text-ink/55">
          A leftover pin is still in this browser.{" "}
          <button className="underline decoration-mustard underline-offset-4" onClick={onDropMissing}>Drop it</button>
        </p>
      )}
    </div>
  );
}
