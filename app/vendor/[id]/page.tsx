import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageHeader";

export default async function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let data;
  try {
    data = await api.vendor(id);
  } catch {
    notFound();
  }
  const { vendor, products } = data;

  return (
    <div className="page-wrap pb-16">
      <PageHeader
        extra={
          <Link href="/shop" className="find-back">
            Back to the stall
          </Link>
        }
      >
        <p className="kicker">This keeper</p>
        <h1 className="mt-1 text-4xl md:text-5xl">{vendor.name}</h1>
        <span className="wavy" aria-hidden="true" />
      </PageHeader>

      <section className="keeper-room mt-6">
        <span className="find-clip" aria-hidden="true" />
        <div className="keeper-room-grid">
          <div className="keeper-room-shot polaroid">
            {vendor.image && <img src={vendor.image} alt="" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {vendor.city && <span className="stamp">{vendor.city}</span>}
              {vendor.since && <span className="house-ticket">since {vendor.since}</span>}
              <span className="stamp">{vendor.findCount} find{vendor.findCount === 1 ? "" : "s"}</span>
            </div>
            {vendor.tagline && <p className="keeper-room-tag">{vendor.tagline}</p>}
            {vendor.story && <p className="keeper-room-story">{vendor.story}</p>}
            {vendor.specialties.length > 0 && (
              <div className="mt-4">
                <p className="find-label">Keeps</p>
                <div className="stall-tags">
                  {vendor.specialties.map((s) => (
                    <Link key={s} href={`/shop?q=${encodeURIComponent(s)}`} className="stall-tag stall-ticket">
                      {s}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <p className="kicker">Their stall</p>
        <h2 className="mt-1 text-3xl md:text-4xl">Finds from this keeper</h2>
        <span className="wavy" aria-hidden="true" />
        {products.length === 0 ? (
          <p className="find-empty mt-6">This keeper’s shelf is empty for now. Wander the stall instead.</p>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
