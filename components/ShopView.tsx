"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Category, GiftPerson, Occasion, PriceBand, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { PageHeader } from "./PageHeader";
import { useCurrency } from "@/lib/currency";
import { AANGAN, HOME_AISLES, HOUSE_ROOMS, WORSHIP_AISLES } from "@/lib/house";

const PAGE_SIZE = 9;

type Filters = {
  category: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
  q: string;
  page: string;
  view: string;
};

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "popular", label: "Popular" },
  { id: "price-asc", label: "low → high" },
  { id: "price-desc", label: "high → low" },
  { id: "rating", label: "Top rated" }
];

const FALLBACK_BANDS: PriceBand[] = [
  { id: "under-299", label: "UNDER ₹299", min: 0, max: 299 },
  { id: "under-499", label: "UNDER ₹499", min: 0, max: 499 },
  { id: "under-999", label: "UNDER ₹999", min: 0, max: 999 },
  { id: "premium", label: "PREMIUM GIFTS", min: 1000, max: null }
];

const KEYS: (keyof Filters)[] = ["category", "sort", "minPrice", "maxPrice", "rating", "q", "page", "view"];

function clean(filters: Filters): Filters {
  return {
    ...filters,
    sort: filters.sort || "featured",
    page: filters.page && Number(filters.page) > 0 ? String(Math.floor(Number(filters.page))) : "1",
    view: filters.view === "list" ? "list" : "grid"
  };
}

function same(a: Filters, b: Filters) {
  const x = clean(a);
  const y = clean(b);
  return KEYS.every((k) => x[k] === y[k]);
}

function bandOn(b: PriceBand, filters: Filters) {
  if (b.max == null) return filters.minPrice === String(b.min) && !filters.maxPrice;
  return filters.maxPrice === String(b.max) && !filters.minPrice;
}

function bandLabel(b: PriceBand, money: (n: number) => string) {
  if (b.max == null) return `FROM ${money(b.min)}`;
  return `UNDER ${money(b.max)}`;
}

export function ShopView({ initial }: { initial: Filters }) {
  const router = useRouter();
  const stallRef = useRef<HTMLDivElement>(null);
  const { money, currency } = useCurrency();
  const priceMark = currency === "SGD" ? "S$" : "₹";
  const [filters, setFilters] = useState(() => clean(initial));
  const [look, setLook] = useState(initial.q);
  const [products, setProducts] = useState<Product[]>([]);
  const [count, setCount] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [cats, setCats] = useState<Category[]>([]);
  const [people, setPeople] = useState<GiftPerson[]>([]);
  const [occasions, setOccasions] = useState<Occasion[]>([]);
  const [bands, setBands] = useState<PriceBand[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const next = clean(initial);
    setFilters((f) => (same(f, next) ? f : next));
    setLook(next.q);
  }, [initial]);

  useEffect(() => {
    Promise.all([api.categories(), api.giftPersons(), api.occasions(), api.priceBands()])
      .then(([c, g, o, b]) => {
        setCats(c);
        setPeople(g);
        setOccasions(o);
        setBands(b);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const q = look.trim();
      setFilters((f) => (f.q === q ? f : { ...f, q, page: "1" }));
    }, 280);
    return () => clearTimeout(t);
  }, [look]);

  useEffect(() => {
    setLoading(true);
    setOffline(false);
    api
      .products({
        q: filters.q,
        category: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        rating: filters.rating,
        sort: filters.sort,
        page: filters.page,
        limit: PAGE_SIZE
      })
      .then((r) => {
        setProducts(r.products);
        setCount(r.count);
        setPages(r.pages || 1);
        setPage(r.page || 1);
        if (r.page && String(r.page) !== filters.page) {
          setFilters((f) => (f.page === String(r.page) ? f : { ...f, page: String(r.page) }));
        }
      })
      .catch(() => {
        setProducts([]);
        setCount(0);
        setPages(1);
        setPage(1);
        setOffline(true);
      })
      .finally(() => setLoading(false));

    const p = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (!v) return;
      if (k === "sort" && v === "featured") return;
      if (k === "page" && v === "1") return;
      if (k === "view" && v === "grid") return;
      p.set(k, v);
    });
    const next = "/shop" + (p.toString() ? `?${p}` : "");
    if (typeof window !== "undefined" && window.location.pathname + window.location.search !== next) {
      router.replace(next, { scroll: false });
    }
  }, [filters, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const title = useMemo(() => {
    const all = [...cats, ...people, ...occasions];
    const known: Record<string, string> = {
      worship: AANGAN,
      "incense-sticks": "Incense Sticks",
      "bamboo-less-incense": "Bamboo-less Incense",
      "incense-cones": "Incense Cones",
      "hawan-kund": "Hawan Kund",
      "worship-gifting": "Puja Gifting",
      "worship-bestsellers": `${AANGAN} picks`,
      "office-organizer": "Office Organizer",
      festival: "Festival & Puja"
    };
    return (
      all.find((c) => c.id === filters.category)?.label ||
      known[filters.category] ||
      (filters.q ? `“${filters.q}”` : "All finds")
    );
  }, [cats, people, occasions, filters.category, filters.q]);

  const rooms = new Set<string>(HOUSE_ROOMS);
  const aisles = cats.filter((c) => rooms.has(c.id));
  const worshipShelf = cats.filter((c) => (WORSHIP_AISLES as readonly string[]).includes(c.id));
  const homeShelf = cats.filter((c) => (HOME_AISLES as readonly string[]).includes(c.id));
  const extras = people.filter((p) => !cats.some((c) => c.id === p.id));
  const extraOccasions = occasions.filter(
    (o) => !cats.some((c) => c.id === o.id) && !people.some((p) => p.id === o.id)
  );
  const priceBands = bands.length ? bands : FALLBACK_BANDS;
  const names = useMemo(() => {
    const next: Record<string, string> = {};
    for (const row of [...cats, ...people, ...occasions]) next[row.id] = row.label;
    return next;
  }, [cats, people, occasions]);

  const patch = (next: Partial<Filters>, resetPage = true) => {
    setFilters((f) => clean({ ...f, ...next, page: resetPage ? "1" : next.page || f.page }));
    if (next.category !== undefined || next.minPrice !== undefined || next.maxPrice !== undefined || next.rating !== undefined) {
      setOpen(false);
    }
  };

  const goPage = (n: number) => {
    const clamped = Math.max(1, Math.min(pages, n));
    setFilters((f) => ({ ...f, page: String(clamped) }));
    stallRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const chips = [
    filters.q
      ? { key: "q", label: `Looking for “${filters.q}”`, clear: () => { setLook(""); patch({ q: "" }); } }
      : null,
    filters.category
      ? { key: "category", label: names[filters.category] || filters.category, clear: () => patch({ category: "" }) }
      : null,
    priceBands.find((b) => bandOn(b, filters))
      ? {
          key: "price",
          label: priceBands.find((b) => bandOn(b, filters))!.label,
          clear: () => patch({ minPrice: "", maxPrice: "" })
        }
      : null,
    filters.rating
      ? {
          key: "rating",
          label: filters.rating === "4.5" ? "4.5★ & above" : "4★ & above",
          clear: () => patch({ rating: "" })
        }
      : null
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const tuned = chips.length;
  const from = count === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(count, (page - 1) * PAGE_SIZE + products.length);
  const list = filters.view === "list";

  const board = (
    <aside className="stall-board">
      <span className="stall-clip" aria-hidden="true" />
      <p className="stall-board-kicker">Tune the stall</p>
      <p className="stall-board-note">Peel a tag. The finds shuffle.</p>

      <fieldset className="stall-set">
        <legend>Aisle</legend>
        <div className="stall-tags">
          {[{ id: "", label: "All finds" }, ...aisles].map((c) => (
            <button
              key={c.id || "all"}
              type="button"
              className={`stall-tag ${filters.category === c.id ? "is-on" : ""}`}
              onClick={() => patch({ category: c.id })}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      {homeShelf.length > 0 && (
        <fieldset className="stall-set">
          <legend>Home & Room shelf</legend>
          <div className="stall-tags">
            {homeShelf.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`stall-tag ${filters.category === c.id ? "is-on" : ""}`}
                onClick={() => patch({ category: filters.category === c.id ? "home" : c.id })}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {worshipShelf.length > 0 && (
        <fieldset className="stall-set">
          <legend>{AANGAN} shelf</legend>
          <div className="stall-tags">
            {worshipShelf.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`stall-tag ${filters.category === c.id ? "is-on" : ""}`}
                onClick={() => patch({ category: filters.category === c.id ? "worship" : c.id })}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {extras.length > 0 && (
        <fieldset className="stall-set">
          <legend>For whom</legend>
          <div className="stall-tags">
            {extras.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`stall-tag ${filters.category === p.id ? "is-on" : ""}`}
                onClick={() => patch({ category: filters.category === p.id ? "" : p.id })}
              >
                {p.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {extraOccasions.length > 0 && (
        <fieldset className="stall-set">
          <legend>Occasion</legend>
          <div className="stall-tags">
            {extraOccasions.map((o) => (
              <button
                key={o.id}
                type="button"
                className={`stall-tag ${filters.category === o.id ? "is-on" : ""}`}
                onClick={() => patch({ category: filters.category === o.id ? "" : o.id })}
              >
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="stall-set">
        <legend>Price ticket</legend>
        <div className="stall-tags">
          <button
            type="button"
            className={`stall-tag stall-ticket ${!filters.maxPrice && !filters.minPrice ? "is-on" : ""}`}
            onClick={() => patch({ maxPrice: "", minPrice: "" })}
          >
            Any purse
          </button>
          {priceBands.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`stall-tag stall-ticket ${bandOn(b, filters) ? "is-on" : ""}`}
              onClick={() =>
                patch({
                  maxPrice: b.max == null ? "" : String(b.max),
                  minPrice: b.max == null ? String(b.min) : ""
                })
              }
            >
              {bandLabel(b, money)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="stall-set">
        <legend>House stars</legend>
        <div className="stall-tags">
          {[
            ["", "Any"],
            ["4", "4★ & up"],
            ["4.5", "4.5★ & up"]
          ].map(([v, l]) => (
            <button
              key={l}
              type="button"
              className={`stall-tag ${filters.rating === v ? "is-on" : ""}`}
              onClick={() => patch({ rating: v })}
            >
              {l}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        className="stall-clear"
        onClick={() => {
          setLook("");
          setFilters(clean({ category: "", sort: "featured", minPrice: "", maxPrice: "", rating: "", q: "", page: "1", view: filters.view }));
        }}
      >
        Sweep the stall clean
      </button>
    </aside>
  );

  return (
    <div className="page-wrap pb-16">
      <PageHeader>
        <p className="kicker">The stall</p>
        <h1 className="mt-1 text-4xl md:text-5xl">{title}</h1>
        <span className="wavy" aria-hidden="true" />
        <p className="mt-3 max-w-md font-[family-name:var(--font-caveat)] text-[1.35rem] leading-snug text-plum/80">
          Polaroids on the counter — or the handwritten ledger, if you prefer to browse that way.
        </p>
      </PageHeader>

      <div className="stall-bar">
        <label className="stall-look">
          <span className="sr-only">Look through the stall</span>
          <input
            value={look}
            onChange={(e) => setLook(e.target.value)}
            placeholder="Look through the stall…"
            className="ink-select w-full px-3 py-2"
          />
        </label>
        <div className="stall-sorts" role="group" aria-label="Sort finds">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`stall-tag ${filters.sort === s.id ? "is-on" : ""}`}
              onClick={() => patch({ sort: s.id })}
            >
              {s.id.startsWith("price") ? `${priceMark} ${s.label}` : s.label}
            </button>
          ))}
        </div>
        <div className="stall-views" role="group" aria-label="Listing style">
          <button
            type="button"
            className={`stall-view ${!list ? "is-on" : ""}`}
            aria-pressed={!list}
            onClick={() => patch({ view: "grid" }, false)}
          >
            Polaroids
          </button>
          <button
            type="button"
            className={`stall-view ${list ? "is-on" : ""}`}
            aria-pressed={list}
            onClick={() => patch({ view: "list" }, false)}
          >
            Ledger
          </button>
        </div>
        <button type="button" className="stall-tune lg:hidden" onClick={() => setOpen(true)}>
          Tune the stall{tuned > 0 ? ` · ${tuned}` : ""}
        </button>
      </div>

      {chips.length > 0 && (
        <div className="stall-chips">
          {chips.map((c) => (
            <button key={c.key} type="button" className="stall-chip" onClick={c.clear}>
              {c.label} <span aria-hidden="true">✕</span>
            </button>
          ))}
        </div>
      )}

      <div ref={stallRef} className="mt-6 grid items-start gap-6 lg:grid-cols-[250px_1fr]">
        <div className="hidden lg:block">{board}</div>
        <div>
          <p className="stall-count">
            {loading
              ? "Shuffling the stall…"
              : count === 0
                ? "Nothing on this stall yet"
                : `${from}–${to} of ${count} finds · page ${page} of ${pages}`}
          </p>

          {offline ? (
            <div className="stall-empty">
              <span className="stamp">offline</span>
              <p>The catalog API is napping. Start it on port 8080 and refresh.</p>
            </div>
          ) : loading ? (
            <div className={list ? "stall-ledger" : "stall-grid"}>
              {Array.from({ length: list ? 5 : 6 }).map((_, i) => (
                <div key={i} className={list ? "stall-skelly-row" : "stall-skelly"} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="stall-empty">
              <span className="stamp">empty stall</span>
              <p>Hmm… nothing Aatrangi under that combination.</p>
              <button
                type="button"
                className="btn-blob btn-plum mt-4"
                onClick={() => {
                  setLook("");
                  setFilters(clean({ category: "", sort: "featured", minPrice: "", maxPrice: "", rating: "", q: "", page: "1", view: filters.view }));
                }}
              >
                Sweep it clean
              </button>
              <Link href="/shop" className="mt-3 block font-[family-name:var(--font-caveat)] text-lg text-plum underline decoration-mustard underline-offset-4">
                Or start from all finds
              </Link>
            </div>
          ) : list ? (
            <div className="stall-ledger">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} layout="list" />
              ))}
            </div>
          ) : (
            <div className="stall-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {!loading && !offline && pages > 1 && (
            <nav className="stall-pages" aria-label="Stall pages">
              <button type="button" className="stall-page-nav" disabled={page <= 1} onClick={() => goPage(page - 1)}>
                ← earlier stall
              </button>
              <div className="stall-page-nums">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`stall-page ${n === page ? "is-on" : ""}`}
                    aria-current={n === page ? "page" : undefined}
                    onClick={() => goPage(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <button type="button" className="stall-page-nav" disabled={page >= pages} onClick={() => goPage(page + 1)}>
                later stall →
              </button>
            </nav>
          )}
        </div>
      </div>

      {open && (
        <div className="stall-sheet lg:hidden">
          <button type="button" className="stall-sheet-scrim" aria-label="Close filters" onClick={() => setOpen(false)} />
          <div className="stall-sheet-panel">
            {board}
            <button type="button" className="btn-blob btn-plum btn-block mt-4" onClick={() => setOpen(false)}>
              Show the stall
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
