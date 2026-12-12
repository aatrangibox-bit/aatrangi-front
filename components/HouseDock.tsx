"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

const TABS = [
  { href: "/", label: "Home", match: "home" },
  { href: "/shop", label: "Stall", match: "shop" },
  { href: "/cart", label: "Bag", match: "bag" },
  { href: "/wishlist", label: "Wall", match: "wall" },
  { href: "/account", label: "You", match: "you" }
] as const;

function active(match: (typeof TABS)[number]["match"], pathname: string) {
  if (match === "home") return pathname === "/";
  if (match === "shop") return pathname === "/shop" || pathname.startsWith("/product");
  if (match === "bag") return pathname === "/cart" || pathname === "/checkout";
  if (match === "wall") return pathname === "/wishlist";
  return pathname === "/account" || pathname.startsWith("/account");
}

export function HouseDock() {
  const pathname = usePathname() || "/";
  const { cartCount, wish } = useStore();

  return (
    <nav className="house-dock lg:hidden" aria-label="House">
      {TABS.map((tab) => {
        const on = active(tab.match, pathname);
        const count = tab.match === "bag" ? cartCount : tab.match === "wall" ? wish.length : 0;
        return (
          <Link key={tab.href} href={tab.href} className={`house-dock-tab ${on ? "is-on" : ""}`} aria-current={on ? "page" : undefined}>
            <span className="house-dock-ico" aria-hidden="true">
              {tab.match === "home" && <HomeIco />}
              {tab.match === "shop" && <StallIco />}
              {tab.match === "bag" && <BagIco />}
              {tab.match === "wall" && <HeartIco />}
              {tab.match === "you" && <YouIco />}
              {count > 0 && <span className="house-dock-count">{count}</span>}
            </span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function HomeIco() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 11.5 12 5l8 6.5V20H4z" strokeLinejoin="round" />
      <path d="M9 20v-6h6v6" />
    </svg>
  );
}
function StallIco() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 11h18L19 7H5L3 11z" strokeLinejoin="round" />
      <path d="M5 11v9h14v-9" />
      <path d="M12 11v9M3 11v2M21 11v2" strokeLinecap="round" />
    </svg>
  );
}
function BagIco() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 8h12l-1 12H7L6 8z" />
      <path d="M9 8V7a3 3 0 016 0v1" strokeLinecap="round" />
    </svg>
  );
}
function HeartIco() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 20s-7-4.4-9.2-8.2C1 8.8 2.4 6 5.2 6c1.7 0 2.9 1 3.8 2.2C9.9 7 11.1 6 12.8 6c2.8 0 4.2 2.8 2.4 5.8C13 15.6 12 20 12 20z" />
    </svg>
  );
}
function YouIco() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19c1.4-3.2 4-5 7-5s5.6 1.8 7 5" strokeLinecap="round" />
    </svg>
  );
}
