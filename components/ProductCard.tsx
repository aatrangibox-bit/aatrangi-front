"use client";

import Link from "next/link";
import type { Product } from "@/lib/types";
import { discount, stars } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useCurrency } from "@/lib/currency";
import { KeeperMark } from "./KeeperMark";

export function ProductCard({
  product: p,
  compact = false,
  layout = "grid"
}: {
  product: Product;
  compact?: boolean;
  layout?: "grid" | "list";
}) {
  const { add, toggleWish, wish } = useStore();
  const { money } = useCurrency();
  const off = discount(p.price, p.originalPrice);
  const on = wish.includes(p.id);

  if (layout === "list") {
    return (
      <article className="stall-row">
        <Link href={`/product/${p.id}`} className="stall-row-shot">
          {p.badge && <span className="stamp stall-row-stamp">{p.badge}</span>}
          <img src={p.image} alt={p.name} />
        </Link>
        <div className="min-w-0">
          <h3 className="font-hand text-[1.45rem] leading-snug text-plum">
            <Link href={`/product/${p.id}`}>{p.name}</Link>
          </h3>
          <KeeperMark vendor={p.vendor} className="mt-0.5" />
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink/60">{p.shortDesc}</p>
          <p className="mt-1 text-sm text-mustard">
            {stars(p.rating)} <span className="text-ink/40">({p.reviewCount})</span>
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-2">
            <strong className="text-plum">{money(p.price)}</strong>
            <s className="text-sm text-ink/35">{money(p.originalPrice)}</s>
            {off > 0 && (
              <span className="font-[family-name:var(--font-caveat)] text-lg text-green">{off}% off</span>
            )}
          </p>
        </div>
        <div className="stall-row-acts">
          <button className="btn-blob btn-plum py-2 text-xl" onClick={() => add(p.id)}>
            Add to bag
          </button>
          <Link href={`/product/${p.id}`} className="btn-blob btn-ghost py-2 text-xl">
            View
          </Link>
          <button
            className={`stall-heart ${on ? "is-on" : ""}`}
            aria-label="Wishlist"
            onClick={() => toggleWish(p.id)}
          >
            ❤
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="old-frame group relative flex flex-col overflow-hidden">
      <span className="zz" aria-hidden="true" />
      <Link href={`/product/${p.id}`} className="relative block overflow-hidden bg-cream-2">
        {p.badge && <span className="stamp absolute top-3 left-3 z-10">{p.badge}</span>}
        <img src={p.image} alt={p.name} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
      </Link>
      <button
        className={`absolute top-5 right-3 grid h-9 w-9 place-items-center border border-plum bg-cream text-sm ${on ? "text-coral" : "text-plum"}`}
        aria-label="Wishlist"
        onClick={() => toggleWish(p.id)}
      >
        ❤
      </button>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="font-hand text-[1.35rem] leading-snug text-plum">
          <Link href={`/product/${p.id}`}>{p.name}</Link>
        </h3>
        <KeeperMark vendor={p.vendor} />
        {!compact && <p className="text-[13px] leading-relaxed text-ink/60">{p.shortDesc}</p>}
        <p className="text-sm text-mustard">{stars(p.rating)} <span className="text-ink/40">({p.reviewCount})</span></p>
        <p className="flex flex-wrap items-baseline gap-2">
          <strong className="text-plum">{money(p.price)}</strong>
          <s className="text-sm text-ink/35">{money(p.originalPrice)}</s>
          {off > 0 && <span className="font-[family-name:var(--font-caveat)] text-lg text-green">{off}% off</span>}
        </p>
        <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row">
          <button className="btn-blob btn-plum flex-1 py-2 text-xl" onClick={() => add(p.id)}>
            Add to bag
          </button>
          <Link href={`/product/${p.id}`} className="btn-blob btn-ghost flex-1 py-2 text-xl">
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
