import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { HOUSE_WHATSAPP } from "@/lib/house";

export default function AboutPage() {
  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">The house story</p>
        <h1 className="mb-2 text-4xl sm:text-[2.75rem] lg:text-5xl">
          Why we stay <span lang="hi">अंतरंगी</span>.
        </h1>
      </PageHeader>

      <section className="house-story">
        <span className="house-tape" aria-hidden="true" />
        <div>
          <span className="stamp">since always</span>
          <p className="kicker mt-4">Stay weird. Stay Aatrangi.</p>
          <h2 className="font-hand mt-1 text-3xl text-plum">An old-school house of curious gifts.</h2>
          <span className="wavy" aria-hidden="true" />
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink/70">
            Aatrangi is not a warehouse with a nicer font. It is a house: polaroids on the counter, mustard packing slips, keepers from Jaipur to Prayagraj, and finds you will not see next door.
          </p>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/70">
            We pack like a letter. We refuse ordinary. This demo still behaves like the real till — rupees in the books, a purse that can speak Singapore dollars, a bag that never leaves your browser.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-blob btn-plum">
              Walk the stall
            </Link>
            <Link href="/contact" className="btn-blob btn-ghost">
              Write to the house
            </Link>
          </div>
        </div>
        <ul className="house-story-notes">
          {[
            ["The keepers", "Moonlight Studio, Pebble Workshop, Mustard Press, House of Winks, Tiny Grove, Pankhudiyan — makers, not a faceless warehouse."],
            ["The packing", "Standard is free above ₹999. Express if you are in a hurry. Everything leaves as a note, not a carton."],
            ["The ping", `WhatsApp the house on ${HOUSE_WHATSAPP.pretty}. We still answer like it matters.`]
          ].map(([title, copy]) => (
            <li key={title} className="old-frame px-4 py-3">
              <strong className="font-hand text-xl text-plum">{title}</strong>
              <p className="mt-1 text-sm leading-relaxed text-ink/65">{copy}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
