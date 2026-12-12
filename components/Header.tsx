"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { SearchModal } from "./SearchModal";
import { Logo } from "./Logo";
import { CartPeek } from "./CartPeek";
import { PurseSwitch } from "./PurseSwitch";
import { useCurrency } from "@/lib/currency";
import { AANGAN, HOUSE_ROOMS, HOUSE_WHATSAPP } from "@/lib/house";

const HOUSE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];

const FALLBACK_STALL = [
  { href: "/shop?category=gifts", label: "Gifts" },
  { href: "/shop?category=her", label: "For Her" },
  { href: "/shop?category=him", label: "For Him" },
  { href: "/shop?category=couples", label: "Couples" },
  { href: "/shop?category=home", label: "Home & Room" },
  { href: "/shop?category=worship", label: AANGAN },
  { href: "/shop?category=aesthetic", label: "Aesthetic Stuff" },
  { href: "/shop?category=quirky", label: "Funny & Quirky" },
  { href: "/shop?category=gadgets", label: "Tech & Gadgets" },
  { href: "/shop?category=party", label: "Party & Celebration" },
  { href: "/shop?category=trending", label: "Trending Now" }
];

export function Header() {
  const { cartCount, wish } = useStore();
  const { user } = useSession();
  const pathname = usePathname();
  const [category, setCategory] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [peek, setPeek] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const [stall, setStall] = useState(FALLBACK_STALL);
  const [freeAt, setFreeAt] = useState(999);
  const lastCount = useRef<number | null>(null);
  const { money } = useCurrency();

  useEffect(() => {
    api.meta().then((m) => {
      setFreeAt(m.freeShippingAt || 999);
    }).catch(() => {});
    api
      .categories()
      .then((cats: Category[]) => {
        if (!cats.length) return;
        const rooms = new Set<string>(HOUSE_ROOMS);
        setStall(
          cats
            .filter((c) => rooms.has(c.id))
            .map((c) => ({ href: `/shop?category=${c.id}`, label: c.label }))
        );
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (lastCount.current === null) {
      lastCount.current = cartCount;
      return;
    }
    if (cartCount > lastCount.current && pathname !== "/cart") setPeek(true);
    lastCount.current = cartCount;
  }, [cartCount, pathname]);

  useEffect(() => {
    setCategory(new URLSearchParams(window.location.search).get("category"));
    setPeek(false);
    setOpen(false);
    setMore(false);
  }, [pathname]);

  useEffect(() => {
    if (!more) return;
    function onDoc(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMore(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [more]);

  const ticker = `✦ FREE SHIPPING ON ORDERS ABOVE ${money(freeAt)} ✦`;
  const menu = [...HOUSE_LINKS, ...stall, { href: "/account", label: user ? user.name.split(" ")[0] : "Account" }, { href: "/track", label: "Track order" }];
  const extra = stall;

  function roomOn(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/shop") return pathname.startsWith("/shop") && !category;
    if (href.includes("category=")) {
      return pathname.startsWith("/shop") && category === href.split("category=")[1];
    }
    return pathname === href;
  }

  const extraOn = extra.some((n) => roomOn(n.href));

  return (
    <>
      <div className="overflow-hidden bg-plum text-cream">
        <div className="ticker py-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>{ticker}</span>
          ))}
        </div>
        <span className="zz zz-cream" aria-hidden="true" />
      </div>
      <header className="house-bar">
        <div className="page-wrap house-bar-row">
          <HouseIco
            className="house-ico-phone"
            label="Open the house"
            word="In"
            onClick={() => setOpen(true)}
          >
            <MenuIcon />
          </HouseIco>
          <Logo variant="horizontal" />
          <nav className="house-nav" aria-label="Rooms of the house">
            {HOUSE_LINKS.map((n, i) => (
              <span key={n.href + n.label} className="contents">
                {i > 0 && <span className="house-nav-sep" aria-hidden="true">✦</span>}
                <Link href={n.href} className={`house-nav-link${roomOn(n.href) ? " is-on" : ""}`}>
                  {n.label}
                </Link>
              </span>
            ))}
            {extra.length > 0 && (
              <div className="house-more" ref={moreRef}>
                <button
                  type="button"
                  className={`house-nav-more${more || extraOn ? " is-on" : ""}`}
                  aria-expanded={more}
                  aria-label="More rooms of the stall"
                  onClick={() => {
                    setPeek(false);
                    setMore((v) => !v);
                  }}
                >
                  stall
                </button>
                {more && (
                  <div className="house-more-slip">
                    <p className="house-more-kicker">The stall</p>
                    {extra.map((n) => (
                      <Link
                        key={n.href + n.label}
                        href={n.href}
                        className={`house-more-link${roomOn(n.href) ? " is-on" : ""}`}
                        onClick={() => setMore(false)}
                      >
                        {n.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </nav>
          <div className="house-tools">
            <PurseSwitch compact />
            <HouseIco
              label="Look around"
              word="Look"
              onClick={() => {
                setMore(false);
                setSearch(true);
              }}
            >
              <SearchIcon />
            </HouseIco>
            <HouseIco
              href="/account"
              className="house-ico-desk"
              label={user ? user.name : "Your corner"}
              word="You"
              active={pathname.startsWith("/account")}
            >
              <UserIcon />
            </HouseIco>
            <HouseIco
              href="/wishlist"
              className="house-ico-desk"
              label="Keepsake wall"
              word="Wall"
              active={pathname.startsWith("/wishlist")}
              count={wish.length}
            >
              <HeartIcon filled={wish.length > 0} />
            </HouseIco>
            <div className="relative">
              <HouseIco
                label="Peek at your bag"
                word="Bag"
                active={peek || pathname === "/cart"}
                count={cartCount}
                expanded={peek}
                onClick={() => {
                  setMore(false);
                  setPeek((v) => !v);
                }}
              >
                <BagIcon filled={cartCount > 0} />
              </HouseIco>
              {peek && <CartPeek onClose={() => setPeek(false)} />}
            </div>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" onClick={() => setOpen(false)}>
          <div className="house-menu" onClick={(e) => e.stopPropagation()}>
            <span className="stall-clip" aria-hidden="true" />
            <div className="house-menu-head">
              <strong className="font-hand text-2xl text-plum">The house</strong>
              <HouseIco label="Close the house" onClick={() => setOpen(false)}>
                <CloseIcon />
              </HouseIco>
            </div>
            <p className="mb-2 text-[0.72rem] font-extrabold tracking-[0.12em] uppercase text-plum">The purse</p>
            <PurseSwitch />
            <nav className="mt-4 flex flex-col">
              {menu.map((n) => (
                <Link
                  key={n.href + n.label}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={`house-menu-link${roomOn(n.href) ? " is-on" : ""}`}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
            <a
              className="house-wa-note"
              href={HOUSE_WHATSAPP.href}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
            >
              WhatsApp the house
            </a>
          </div>
        </div>
      )}
      {search && <SearchModal onClose={() => setSearch(false)} />}
    </>
  );
}

function HouseIco({
  href,
  label,
  word,
  onClick,
  active,
  count,
  expanded,
  className = "",
  children
}: {
  href?: string;
  label: string;
  word?: string;
  onClick?: () => void;
  active?: boolean;
  count?: number;
  expanded?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const cls = `house-ico${active ? " is-on" : ""}${className ? ` ${className}` : ""}`;
  const inner = (
    <>
      {children}
      {word ? <span className="house-ico-word">{word}</span> : null}
      {count ? <span className="house-ico-count">{count}</span> : null}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={label} title={label}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" className={cls} aria-label={label} title={label} aria-expanded={expanded} onClick={onClick}>
      {inner}
    </button>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 7.2h13.2M6.4 12h10.4M7.8 16.8h8.6" strokeLinecap="round" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 7.4l10 9.2M17.2 7l-10 9.6" strokeLinecap="round" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <ellipse cx="10.5" cy="10.5" rx="6.4" ry="6.1" />
      <path d="M15.4 15.8l4.4 4" strokeLinecap="round" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M5.2 19.2V8.6L12 4.8l6.8 3.8v10.6" strokeLinejoin="round" />
      <circle cx="12" cy="12.6" r="2.1" />
      <path d="M9.4 19.2v-2.4c0-1.4 1.2-2.4 2.6-2.4s2.6 1 2.6 2.4v2.4" strokeLinecap="round" />
    </svg>
  );
}
function HeartIcon({ filled }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
      <path d="M12 19.6s-6.6-4-8.7-7.6C1.6 9.2 2.9 6.6 5.5 6.6c1.6 0 2.7.9 3.6 2.1C10 7.5 11.1 6.6 12.7 6.6c2.6 0 4 2.6 2.2 5.4C13.1 15.6 12 19.6 12 19.6z" />
    </svg>
  );
}
function BagIcon({ filled }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8">
      <path d="M6.2 8.2h11.6l-.9 11.2H7.1L6.2 8.2z" />
      <path d="M9.1 8.2V7.1a2.9 2.9 0 015.8 0v1.1" strokeLinecap="round" fill="none" />
    </svg>
  );
}
