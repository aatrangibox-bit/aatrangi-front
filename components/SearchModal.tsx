"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useCurrency } from "@/lib/currency";
import { KeeperMark } from "./KeeperMark";

export function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Product[] | null>(null);
  const { money } = useCurrency();

  useEffect(() => {
    const t = setTimeout(() => {
      if (!q.trim()) { setHits(null); return; }
      api.products({ q }).then((r) => setHits(r.products.slice(0, 8))).catch(() => setHits([]));
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="house-search-scrim" onClick={onClose}>
      <div className="house-search" onClick={(e) => e.stopPropagation()}>
        <span className="stall-clip" aria-hidden="true" />
        <div className="flex gap-2">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find something aatrangi…" className="ink-select flex-1 px-4 py-3 outline-none" />
          <button className="grid h-11 w-11 place-items-center border border-plum text-plum" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="mt-3 max-h-[50vh] overflow-auto">
          {hits === null && <p className="p-3 text-sm text-ink/50">Try “lamp”, “quirky”, or “for her”.</p>}
          {hits && hits.length === 0 && <p className="p-6 text-center font-semibold text-plum">Hmm… nothing Aatrangi here yet.</p>}
          {hits?.map((p) => (
            <Link key={p.id} href={`/product/${p.id}`} onClick={onClose} className="flex items-center gap-3 border-b border-plum/10 py-3">
              <img src={p.image} alt="" className="h-14 w-14 border border-plum/20 object-cover" />
              <span className="flex-1">
                <strong className="block text-plum">{p.name}</strong>
                <KeeperMark vendor={p.vendor} />
                <em className="text-sm not-italic text-ink/55">{p.shortDesc}</em>
              </span>
              <b>{money(p.price)}</b>
            </Link>
          ))}
          {hits && hits.length > 0 && q.trim() && (
            <Link
              href={`/shop?q=${encodeURIComponent(q.trim())}`}
              onClick={onClose}
              className="mt-2 block py-2 text-center font-[family-name:var(--font-caveat)] text-lg text-plum underline decoration-mustard underline-offset-4"
            >
              See all in the stall
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
