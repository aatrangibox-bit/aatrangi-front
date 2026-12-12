import { ShopView } from "@/components/ShopView";

export default async function ShopPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const pick = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v || "";
  };
  return (
    <ShopView
      initial={{
        category: pick("category"),
        sort: pick("sort") || "featured",
        minPrice: pick("minPrice"),
        maxPrice: pick("maxPrice"),
        rating: pick("rating"),
        q: pick("q"),
        page: pick("page") || "1",
        view: pick("view") === "list" ? "list" : "grid"
      }}
    />
  );
}
