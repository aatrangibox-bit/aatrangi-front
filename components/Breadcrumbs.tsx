"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { AANGAN } from "@/lib/house";

const ROUTES: Record<string, string> = {
  shop: "Shop",
  product: "Find",
  cart: "Bag",
  checkout: "Checkout",
  wishlist: "Wishlist",
  account: "Corner",
  vendor: "Keeper",
  contact: "Contact",
  about: "About",
  track: "Track order",
  shipping: "Shipping",
  returns: "Returns",
  faq: "FAQs",
  "forgot-password": "Lost key",
  "reset-password": "New key"
};

const SORTS: Record<string, string> = {
  newest: "New arrivals",
  popular: "Best sellers",
  featured: "Featured",
  "price-asc": "Low to high",
  "price-desc": "High to low",
  rating: "Top rated"
};

type Crumb = { href?: string; label: string };

export function Breadcrumbs() {
  const pathname = usePathname() || "/";
  const search = useSearchParams();
  const [names, setNames] = useState<Record<string, string>>({});
  const [productName, setProductName] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [ready, setReady] = useState(false);

  const parts = pathname.split("/").filter(Boolean);
  const productId = parts[0] === "product" ? parts[1] : "";
  const vendorId = parts[0] === "vendor" ? parts[1] : "";
  const category = search.get("category") || "";
  const sort = search.get("sort") || "";
  const q = search.get("q") || "";
  const trackId = search.get("id") || "";

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    Promise.all([api.categories(), api.giftPersons(), api.occasions()])
      .then(([cats, people, occasions]) => {
        const next: Record<string, string> = {};
        for (const row of [...cats, ...people, ...occasions]) next[row.id] = row.label;
        setNames(next);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!productId) {
      setProductName("");
      return;
    }
    let live = true;
    api
      .product(productId)
      .then((r) => {
        if (live) setProductName(r.product.name);
      })
      .catch(() => {
        if (live) setProductName(titleCase(productId));
      });
    return () => {
      live = false;
    };
  }, [productId]);

  useEffect(() => {
    if (!vendorId) {
      setVendorName("");
      return;
    }
    let live = true;
    api
      .vendor(vendorId)
      .then((r) => {
        if (live) setVendorName(r.vendor.name);
      })
      .catch(() => {
        if (live) setVendorName(titleCase(vendorId));
      });
    return () => {
      live = false;
    };
  }, [vendorId]);

  const crumbs = buildCrumbs({
    parts,
    category,
    sort,
    q,
    trackId,
    productName,
    vendorName,
    names
  });

  if (!ready) return null;

  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={`${c.label}-${i}`}>
              {i > 0 && (
                <span className="crumbs-sep" aria-hidden="true">
                  ✦
                </span>
              )}
              {last || !c.href ? (
                <span className="stamp crumbs-here">{c.label}</span>
              ) : (
                <Link href={c.href}>{c.label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function buildCrumbs({
  parts,
  category,
  sort,
  q,
  trackId,
  productName,
  vendorName,
  names
}: {
  parts: string[];
  category: string;
  sort: string;
  q: string;
  trackId: string;
  productName: string;
  vendorName: string;
  names: Record<string, string>;
}): Crumb[] {
  const crumbs: Crumb[] = [{ href: "/", label: "Home" }];
  if (parts.length === 0) return crumbs;

  if (parts[0] === "vendor") {
    crumbs.push({ href: "/shop", label: "Shop" });
    crumbs.push({ label: vendorName || titleCase(parts[1] || "Keeper") });
    return crumbs;
  }

  if (parts[0] === "product") {
    crumbs.push({ href: "/shop", label: "Shop" });
    crumbs.push({ label: productName || titleCase(parts[1] || "Find") });
    return crumbs;
  }

  if (parts[0] === "checkout") {
    crumbs.push({ href: "/cart", label: "Bag" });
    crumbs.push({ label: "Checkout" });
    return crumbs;
  }

  if (parts[0] === "forgot-password" || parts[0] === "reset-password") {
    crumbs.push({ href: "/account", label: "Corner" });
    crumbs.push({ label: ROUTES[parts[0]] });
    return crumbs;
  }

  crumbs.push({
    href: `/${parts[0]}`,
    label: ROUTES[parts[0]] || titleCase(parts[0])
  });

  if (parts[0] === "shop") {
    if (category) {
      const roomWords: Record<string, string> = {
        worship: AANGAN,
        "worship-bestsellers": `${AANGAN} picks`,
        "office-organizer": "Office Organizer"
      };
      crumbs.push({ label: names[category] || roomWords[category] || titleCase(category) });
    }
    else if (q) crumbs.push({ label: `“${q}”` });
    else if (sort && SORTS[sort] && sort !== "featured") crumbs.push({ label: SORTS[sort] });
  }

  if (parts[0] === "track" && trackId) crumbs.push({ label: trackId });

  return crumbs;
}

function titleCase(value: string) {
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
