import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export default function NotFound() {
  return (
    <div className="page-wrap py-16 text-center">
      <PageHeader />
      <p className="font-hand mt-8 text-sm font-semibold tracking-[0.2em] text-coral uppercase">404</p>
      <h1 className="mt-2 text-4xl">This find wandered off.</h1>
      <p className="mx-auto mt-3 mb-6 max-w-md text-ink/65">The page or product you wanted is not in this Aatrangi universe.</p>
      <Link href="/shop" className="btn-blob btn-plum">Explore finds</Link>
    </div>
  );
}
