import Link from "next/link";
import { notFound } from "next/navigation";
import { api, discount, stars } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { ProductActions } from "@/components/ProductActions";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductViewTracker } from "@/components/ProductViewTracker";
import { PageHeader } from "@/components/PageHeader";
import { KeeperMark } from "@/components/KeeperMark";
import { Money } from "@/lib/currency";

function pretty(value: string) {
  return value.replace(/-/g, " ");
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let data;
  try {
    data = await api.product(id);
  } catch {
    notFound();
  }
  const { product: p, related, keeperFinds = [], reviews } = data;
  const off = discount(p.price, p.originalPrice);
  const shots = (p.gallery?.length ? p.gallery : [p.image]).filter(Boolean);
  const shopIds = new Set([...(p.categories || []), ...(p.forWho || []), ...(p.occasions || [])]);
  const aisles = [...new Set([...(p.categories || []).slice(0, 5), ...(p.forWho || []).slice(0, 2)])];
  const specs = Object.entries(p.specs || {});
  const keeperIds = new Set(keeperFinds.map((item) => item.id));
  const moreStall = related.filter((item) => !keeperIds.has(item.id));

  return (
    <div className="page-wrap pb-16">
      <ProductViewTracker id={p.id} />
      <PageHeader
        extra={
          <Link href="/shop" className="find-back">
            Back to the stall
          </Link>
        }
      >
        <p className="kicker">This find</p>
        <h1 className="mt-1 text-4xl md:text-5xl">{p.name}</h1>
        <span className="wavy" aria-hidden="true" />
      </PageHeader>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.05fr_.95fr]">
        <ProductGallery name={p.name} images={shots} badge={p.badge} />

        <aside className="find-dossier">
          <span className="find-clip" aria-hidden="true" />
          <p className="find-lede">{p.shortDesc}</p>
          {p.vendor && (
            <div className="keeper-slip">
              <p className="find-label">This keeper</p>
              <KeeperMark vendor={p.vendor} />
              {p.vendor.tagline && <p className="keeper-slip-tag">{p.vendor.tagline}</p>}
              <Link href={`/vendor/${p.vendor.id}`} className="keeper-slip-go">
                Visit this keeper’s room
              </Link>
            </div>
          )}
          <p className="find-stars">
            <span className="text-mustard">{stars(p.rating)}</span>{" "}
            <strong>{p.rating}</strong>
            <span className="find-stars-meta"> · {p.reviewCount} scribbles</span>
          </p>
          <p className="find-price">
            <span className="find-ticket"><Money value={p.price} /></span>
            <s className="text-ink/40"><Money value={p.originalPrice} /></s>
            {off > 0 && (
              <span className="font-[family-name:var(--font-caveat)] text-xl font-bold text-green">
                {off}% off
              </span>
            )}
          </p>
          <p className="find-copy">{p.description}</p>
          {p.sold > 0 && (
            <p className="find-packed">{p.sold.toLocaleString("en-IN")} already packed from this stall</p>
          )}
          <ProductActions id={p.id} />
          {aisles.length > 0 && (
            <div className="mt-6">
              <p className="find-label">Aisle</p>
              <div className="stall-tags">
                {aisles.map((c) => (
                  <Link key={c} href={`/shop?category=${c}`} className="stall-tag">
                    {pretty(c)}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {(p.perfectFor || []).length > 0 && (
            <div className="mt-5">
              <p className="find-label">Perfect for</p>
              <div className="stall-tags">
                {(p.perfectFor || []).map((c) => (
                  <Link
                    key={c}
                    href={shopIds.has(c) ? `/shop?category=${c}` : `/shop?q=${encodeURIComponent(pretty(c))}`}
                    className="stall-tag stall-ticket"
                  >
                    {pretty(c)}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="find-pack">
          <p className="find-label">In the box, more or less</p>
          <h2 className="mt-1 text-2xl">What it does</h2>
          <ul>
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
        {specs.length > 0 && (
          <section className="find-spec">
            <p className="find-label">The small print</p>
            <h2 className="mt-1 text-2xl">On the slip</h2>
            <dl>
              {specs.map(([k, v]) => (
                <div key={k} className="find-spec-row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="find-ship">
              Free packing on orders above <Money value={999} /> · Express <Money value={149} /> if you’re impatient
            </p>
          </section>
        )}
      </div>

      <section className="mt-12">
        <p className="kicker">Postcards</p>
        <h2 className="mt-1 text-3xl md:text-4xl">What people scribbled</h2>
        <span className="wavy" aria-hidden="true" />
        {reviews.length === 0 ? (
          <p className="find-empty">No postcards yet. Be the first to scribble on this find.</p>
        ) : (
          <div className="find-mail">
            {reviews.map((r) => (
              <blockquote key={`${r.name}-${r.city}`} className="find-card">
                <p className="text-mustard">{"★".repeat(r.stars)}</p>
                <p className="find-card-text">“{r.text}”</p>
                <footer>
                  — {r.name}, {r.city}
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {keeperFinds.length > 0 && (
        <section className="mt-12">
          <p className="kicker">Same keeper</p>
          <h2 className="mt-1 text-3xl md:text-4xl">More from {p.vendor?.name || "this keeper"}</h2>
          <span className="wavy" aria-hidden="true" />
          <div className="find-related mt-6">
            {keeperFinds.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      )}

      {moreStall.length > 0 && (
        <section className="mt-12">
          <p className="kicker">Still browsing?</p>
          <h2 className="mt-1 text-3xl md:text-4xl">More from this stall</h2>
          <span className="wavy" aria-hidden="true" />
          <div className="find-related mt-6">
            {moreStall.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
