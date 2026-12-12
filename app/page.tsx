import Link from "next/link";
import { api } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SketchHeading } from "@/components/SketchHeading";
import { PageHeader } from "@/components/PageHeader";
import { COUNTER_FINDS, HOUSE_ROOMS } from "@/lib/house";
import { Money } from "@/lib/currency";
import type { Product } from "@/lib/types";

export default async function HomePage() {
  let featured, cats, who, occ, bands, reviews, popular, keepers;
  try {
    [featured, cats, who, occ, bands, reviews, popular, keepers] = await Promise.all([
      api.products({ sort: "featured" }),
      api.categories(),
      api.giftPersons(),
      api.occasions(),
      api.priceBands(),
      api.reviews(),
      api.products({ sort: "popular" }),
      api.vendors()
    ]);
  } catch {
    return (
      <div className="page-wrap py-24 text-center">
        <PageHeader />
        <h1 className="font-hand mt-8 text-4xl text-plum">Aatrangi is warming up</h1>
        <p className="mx-auto mt-3 max-w-md text-ink/65">Start the Node API on port 8080, then refresh this page.</p>
      </div>
    );
  }
  const rooms = new Set<string>(HOUSE_ROOMS);
  const houseCats = cats.filter((c) => rooms.has(c.id));
  const finds = featured.products.slice(0, 8);
  const picked = COUNTER_FINDS.map((id) => featured.products.find((p) => p.id === id)).filter(Boolean);
  const worshipOnCounter = featured.products.filter((p) => p.categories?.includes("worship"));
  const hero = (picked.length ? picked : [...worshipOnCounter, ...featured.products].filter(uniqueById).slice(0, 4)) as Product[];
  const trending = popular.products.slice(0, 10);
  const aisles = houseCats.slice(0, 6);

  return (
    <>
      <section className="house-hero">
        <div className="page-wrap">
          <PageHeader>
            <p className="kicker">The house is open</p>
          </PageHeader>

          <div className="house-front">
            <span className="house-tape" aria-hidden="true" />
            <div className="house-welcome">
              <div className="house-welcome-stamps">
                <span className="stamp">open</span>
                <span className="house-ticket">Free packing above <Money value={999} /></span>
              </div>
              <p className="kicker">Stay weird. Stay Aatrangi.</p>
              <h1 className="mb-2 text-4xl sm:text-[2.85rem] lg:text-[3.35rem]">
                Find something <span lang="hi">अंतरंगी</span>.
              </h1>
              <span className="wavy" aria-hidden="true" />
              <p className="house-lede">
                Unique finds for unique people. An old-school house of curious gifts — elegant, colourful, a little rebellious.
              </p>
              <ul className="house-promises">
                <li>Packed like a letter, not a carton</li>
                <li>Finds you will not see next door</li>
                <li>Slightly rebellious. Never boring.</li>
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/shop" className="btn-blob btn-plum">
                  Explore the stall
                </Link>
                <Link href="/shop?category=gifts" className="btn-blob btn-ghost">
                  Shop gifts
                </Link>
              </div>
              {aisles.length > 0 && (
                <div className="house-aisles">
                  {aisles.map((c) => (
                    <Link key={c.id} href={`/shop?category=${c.id}`} className="stall-tag">
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
              <p className="house-peek">Today on the counter →</p>
            </div>

            <div className="house-window">
              {hero.map((p, i) => (
                <Link key={p.id} href={`/product/${p.id}`} className={`house-shot house-shot-${i + 1}`}>
                  {i === 0 && <span className="stamp house-shot-badge">today’s wink</span>}
                  {p.badge && i !== 0 && <span className="stamp house-shot-badge">{p.badge}</span>}
                  <img src={p.image} alt={p.name} />
                  <span className="house-shot-name">{counterCaption(p)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-2">
        <div className="page-wrap">
          <SketchHeading kicker="Browse" title="What are you looking for?" sub="Pick a mood. We’ll take it from there." />
          <div className="flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {houseCats.map((c) => (
              <Link key={c.id} href={`/shop?category=${c.id}`} className="old-frame min-w-[150px] overflow-hidden transition hover:-translate-y-1">
                <span className="zz" aria-hidden="true" />
                <img src={c.image} alt="" className="h-36 w-full object-cover" />
                <span className="font-hand block p-3 text-center text-lg text-plum">{c.emoji} {c.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {keepers.vendors.length > 0 && (
        <section className="section pt-2">
          <div className="page-wrap">
            <SketchHeading kicker="The keepers" title="Who keeps this house?" sub="Makers from Jaipur to Prayagraj. Knock on a room." />
            <div className="flex gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible">
              {keepers.vendors.map((v) => (
                <Link key={v.id} href={`/vendor/${v.id}`} className="old-frame keeper-tile min-w-[168px] overflow-hidden transition hover:-translate-y-1">
                  <span className="zz" aria-hidden="true" />
                  {v.image && <img src={v.image} alt="" className="h-36 w-full object-cover" />}
                  <span className="block p-3">
                    <span className="font-hand block text-lg leading-snug text-plum">{v.name}</span>
                    <span className="mt-0.5 block text-xs text-ink/55">{v.city} · {v.findCount} finds</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section pt-2">
        <div className="page-wrap">
          <SketchHeading kicker="Aatrangi finds" title="Things you didn’t know you needed." sub="Curated, slightly rebellious, very giftable." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {finds.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap">
          <SketchHeading kicker="For someone" title="Who are you shopping for?" sub="Skip the generic. Start with a person." />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {who.map((g) => (
              <Link key={g.id} href={`/shop?category=${g.id}`} className="old-frame overflow-hidden transition hover:-translate-y-1">
                <img src={g.image} alt="" className="h-40 w-full object-cover" />
                <div className="p-4">
                  <h3 className="text-2xl">{g.label}</h3>
                  <p className="mt-1 text-sm text-ink/60">{g.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section pt-2">
        <div className="page-wrap">
          <SketchHeading kicker="Occasions" title="Gifts by occasion" sub="Including the most Aatrangi reason of all — just because." />
          <div className="flex gap-3 overflow-x-auto pb-2">
            {occ.map((o) => (
              <Link key={o.id} href={`/shop?category=${o.id}`} className={`old-frame min-w-[148px] overflow-hidden ${o.featured ? "bg-plum text-cream" : "text-plum"}`}>
                <span className={`zz ${o.featured ? "zz-cream" : ""}`} aria-hidden="true" />
                <img src={o.image} alt="" className="h-24 w-full object-cover" />
                <span className={`font-hand block p-3 text-lg ${o.featured ? "text-mustard" : ""}`}>{o.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap">
          <SketchHeading kicker="Budgets" title="Great gifts. Great budget." sub="Personality first. Price second." />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {bands.map((b, i) => (
              <Link
                key={b.id}
                href={b.min >= 1000 ? "/shop?minPrice=1000" : `/shop?maxPrice=${b.max}`}
                className={`old-frame p-6 ${i === bands.length - 1 ? "bg-plum text-cream" : "text-plum"}`}
              >
                <span className={`kicker ${i === bands.length - 1 ? "text-mustard" : ""}`}>Great gifts</span>
                <strong className="mt-2 block font-hand text-2xl">
                  {b.max == null ? (
                    <>FROM <Money value={b.min} /></>
                  ) : (
                    <>UNDER <Money value={b.max} /></>
                  )}
                </strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap">
          <div className="relative overflow-hidden bg-plum px-8 py-20 text-center text-cream">
            <span className="zz zz-cream absolute top-0 left-0 right-0" aria-hidden="true" />
            <p className="relative kicker text-mustard">Aatrangi, always</p>
            <h2 className="relative text-4xl text-cream md:text-6xl">Boring is overrated.</h2>
            <span className="wavy mx-auto relative" aria-hidden="true" />
            <p className="relative mx-auto mt-4 mb-8 max-w-lg text-lg text-cream/80">Discover things that make people ask, “Where did you get that?”</p>
            <Link href="/shop?category=quirky" className="btn-blob btn-coral relative">Shop quirky</Link>
            <span className="zz zz-cream absolute bottom-0 left-0 right-0" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap">
          <SketchHeading kicker="Trending" title="What’s hot right now" sub="The finds people keep adding." />
          <div className="flex gap-4 overflow-x-auto pb-2">
            {trending.map((p) => (
              <div key={p.id} className="w-56 shrink-0">
                <ProductCard product={p} compact />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap">
          <SketchHeading kicker="Notes" title="People are loving Aatrangi" sub="Sample notes for this demo store." />
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <blockquote key={r.name} className="old-frame p-6">
                <span className="zz zz-coral" aria-hidden="true" />
                <div className="mt-3 text-mustard">{"★".repeat(r.stars)}</div>
                <p className="my-3 font-[family-name:var(--font-caveat)] text-[1.65rem] leading-snug text-plum">“{r.text}”</p>
                <footer className="text-sm text-ink/50">— {r.name}, {r.city}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="page-wrap text-center">
          <p className="kicker">The club</p>
          <h2 className="text-4xl md:text-5xl">Stay weird. Stay Aatrangi.</h2>
          <span className="wavy mx-auto" aria-hidden="true" />
          <p className="mx-auto mt-3 mb-8 max-w-lg text-ink/65">Follow us for rare finds, gift ideas and things you didn’t know existed.</p>
          <div className="mb-8 grid grid-cols-3 gap-2 md:grid-cols-6">
            {finds.slice(0, 6).map((p) => (
              <Link key={p.id} href={`/product/${p.id}`} className="old-frame overflow-hidden">
                <img src={p.image} alt={p.name} className="aspect-square w-full object-cover transition hover:scale-105" />
              </Link>
            ))}
          </div>
          <a href="https://instagram.com" className="btn-blob btn-plum" target="_blank" rel="noreferrer">Follow Aatrangi</a>
        </div>
      </section>

      <section className="section pt-2">
        <div className="page-wrap">
          <div className="old-frame px-6 py-14 text-center">
            <span className="zz" aria-hidden="true" />
            <h2 className="mt-4 text-4xl">Get the good stuff first.</h2>
            <p className="mx-auto mb-6 mt-2 max-w-md text-ink/65">New finds. Gift ideas. Weirdly good deals. No boring emails.</p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}

function uniqueById(product: Product, index: number, list: Product[]) {
  return list.findIndex((row) => row.id === product.id) === index;
}

function counterCaption(product: Product) {
  if (product.name.length <= 48) return product.name;
  const dash = product.name.split(" - ")[0];
  if (dash !== product.name && dash.length <= 36) return dash;
  const beforeWith = product.name.split(/ with /i)[0];
  if (beforeWith !== product.name && beforeWith.length <= 40) return beforeWith;
  return product.shortDesc || product.name;
}
