import { api } from "@/lib/api";
import { PageHeader } from "@/components/PageHeader";
import { Money } from "@/lib/currency";

export default async function ShippingPage() {
  let freeAt = 999;
  let fee = 79;
  try {
    const meta = await api.meta();
    freeAt = meta.freeShippingAt;
    fee = meta.shippingFee;
  } catch {
    /* fallbacks */
  }
  return (
    <div className="page-wrap py-8">
      <PageHeader>
        <h1 className="h-display text-4xl font-extrabold text-plum">Shipping</h1>
      </PageHeader>
      <div className="mt-4 max-w-2xl">
        <p className="text-ink/70">Free shipping on orders above <Money value={freeAt} />. Below that, a flat <Money value={fee} /> across India.</p>
        <p className="mt-3 text-ink/70">Most demo orders would leave in 2–4 days. This is a sample store — nothing actually ships.</p>
      </div>
    </div>
  );
}
