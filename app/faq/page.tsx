import { PageHeader } from "@/components/PageHeader";
import { Money } from "@/lib/currency";

export default function FaqPage() {
  return (
    <div className="page-wrap py-8">
      <PageHeader>
        <h1 className="h-display text-4xl font-extrabold text-plum">FAQs</h1>
      </PageHeader>
      <div className="mt-6 max-w-2xl">
        <h2 className="font-extrabold text-plum">Is this a real shop?</h2>
        <p className="text-ink/70">This is a working Next.js + Node demo. Products and reviews are sample data.</p>
        <h2 className="mt-6 font-extrabold text-plum">When is shipping free?</h2>
        <p className="text-ink/70">On bag totals of <Money value={999} /> and above.</p>
        <h2 className="mt-6 font-extrabold text-plum">Rupees or Singapore dollars?</h2>
        <p className="text-ink/70">The till keeps rupees. Flip the purse in the header to see Singapore dollars at the house rate (₹62 = S$1). Checkout still packs in rupees.</p>
      </div>
    </div>
  );
}
