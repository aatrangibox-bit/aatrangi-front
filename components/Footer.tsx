import { api } from "@/lib/api";
import { Logo } from "./Logo";
import { AANGAN, HOUSE_ROOMS, HOUSE_WHATSAPP } from "@/lib/house";

export async function Footer() {
  let tagline = "Stay Weird. Stay Aatrangi.";
  let shop: [string, string][] = [
    ["All products", "/shop"],
    ["Trending", "/shop?category=trending"],
    ["New arrivals", "/shop?sort=newest"],
    ["Best sellers", "/shop?sort=popular"],
    ["Gifts", "/shop?category=gifts"],
    [AANGAN, "/shop?category=worship"]
  ];
  let giftBy: [string, string][] = [
    ["For Her", "/shop?category=her"],
    ["For Him", "/shop?category=him"],
    ["Couples", "/shop?category=couples"],
    ["Best friend", "/shop?category=bestie"],
    ["Family", "/shop?category=mom"]
  ];
  let keepersCol: [string, string][] = [];
  try {
    const [meta, cats, people, keepers] = await Promise.all([
      api.meta(),
      api.categories(),
      api.giftPersons(),
      api.vendors()
    ]);
    tagline = meta.tagline || tagline;
    if (cats.length) {
      const rooms = new Set<string>(HOUSE_ROOMS);
      shop = [
        ["All products", "/shop"],
        ...cats.filter((c) => rooms.has(c.id)).slice(0, 6).map((c) => [c.label, `/shop?category=${c.id}`] as [string, string])
      ];
    }
    if (people.length) {
      giftBy = people.map((g) => [g.label, `/shop?category=${g.id}`] as [string, string]);
    }
    if (keepers.vendors.length) {
      keepersCol = keepers.vendors.map((v) => [v.name, `/vendor/${v.id}`] as [string, string]);
    }
  } catch {
    /* keep fallbacks if the API is down */
  }

  return (
    <footer className="footer-house mt-12 text-cream lg:mt-20">
      <span className="zz zz-cream" aria-hidden="true" />
      <div className="page-wrap grid gap-8 py-10 md:grid-cols-3 lg:grid-cols-6 md:gap-10 md:py-16">
        <div>
          <Logo variant="light" className="mb-4" />
          <p className="font-[family-name:var(--font-caveat)] text-2xl text-mustard">{tagline}</p>
          <p className="mt-3 text-sm leading-relaxed text-cream/75">A curated house of cool, weird, beautiful and giftable things. Sample catalog for this demo.</p>
        </div>
        <Col title="Shop" links={shop} />
        <Col title="Gift by" links={giftBy} />
        {keepersCol.length > 0 && <Col title="Keepers" links={keepersCol} />}
        <Col title="The house" links={[["Home", "/"], ["About", "/about"], ["Contact", "/contact"], ["WhatsApp", HOUSE_WHATSAPP.href], ["Catalogue", "/catalogue"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Track order", "/track"], ["FAQs", "/faq"]]} />
        <Col title="Follow" links={[["Instagram", "https://instagram.com"], ["YouTube", "https://youtube.com"], ["Facebook", "https://facebook.com"], ["Pinterest", "https://pinterest.com"]]} />
      </div>
      <p className="border-t border-white/10 py-4 text-center text-sm text-cream/65">© 2026 Aatrangi. All rights reserved.</p>
    </footer>
  );
}

function Col({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="mb-3 font-[family-name:var(--font-caveat)] text-2xl text-mustard">{title}</h2>
      {links.map(([label, href]) => {
        const away = href.startsWith("http");
        return (
          <a
            key={href}
            href={href}
            className="block py-1 text-sm text-cream/85 hover:text-mustard"
            {...(away ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {label}
          </a>
        );
      })}
    </div>
  );
}
