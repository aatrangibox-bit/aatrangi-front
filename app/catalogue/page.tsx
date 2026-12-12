import type { Metadata } from "next";
import { HOUSE_WHATSAPP } from "@/lib/house";
import {
  CATALOGUE_PILLARS,
  HOUSE_CATALOGUE,
  PLACEHOLDER_FINDS,
  catalogueSpreads
} from "@/lib/catalogue";
import { CatalogueActions } from "./CatalogueActions";

export const metadata: Metadata = {
  title: "Catalogue — Aatrangi",
  description: "Aatrangi catalogue. Placeholder finds for now — swap in real products as they arrive."
};

export default function CataloguePage() {
  const spreads = catalogueSpreads(PLACEHOLDER_FINDS);

  return (
    <div className="catalogue-root">
      <CatalogueActions />
      <article className="catalogue-book">
        <section className="catalogue-page catalogue-cover">
          <span className="catalogue-blob is-plum" aria-hidden="true" />
          <span className="catalogue-blob is-mustard" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="catalogue-brand-art" src={HOUSE_CATALOGUE.art} alt="Aatrangi — stay weird, stay Aatrangi" />
        </section>

        {spreads.map((spread, index) => (
          <section key={`spread-${index}`} className="catalogue-page catalogue-spread-page">
            <span className="catalogue-blob is-plum" aria-hidden="true" />
            <span className="catalogue-blob is-mustard" aria-hidden="true" />
            <BrandHead />
            <div className="catalogue-spread">
              <CatalogueCard find={spread.left} />
              {spread.right ? <CatalogueCard find={spread.right} flip /> : <EmptySeat />}
            </div>
            <p className="catalogue-page-foot">{HOUSE_CATALOGUE.kicker}</p>
          </section>
        ))}

        <section className="catalogue-page catalogue-back">
          <span className="catalogue-blob is-plum" aria-hidden="true" />
          <span className="catalogue-blob is-mustard" aria-hidden="true" />
          <BrandHead />
          <h2>A little different. A lot more you.</h2>
          <p>
            {HOUSE_CATALOGUE.note} WhatsApp {HOUSE_WHATSAPP.pretty} or hello@aatrangi.test — say the SKU, the
            count, and the city.
          </p>
          <p className="catalogue-sign">Explore the Aatrangi vibe</p>
        </section>
      </article>
    </div>
  );
}

function BrandHead() {
  return (
    <header className="catalogue-brand-head">
      <p className="catalogue-word">अंतरंगी</p>
      <p className="catalogue-word-en">Aatrangi</p>
      <p className="catalogue-tag">{HOUSE_CATALOGUE.kicker}</p>
      <ul className="catalogue-pillars">
        {CATALOGUE_PILLARS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </header>
  );
}

function CatalogueCard({
  find,
  flip = false
}: {
  find: (typeof PLACEHOLDER_FINDS)[number];
  flip?: boolean;
}) {
  return (
    <article className={`catalogue-card ${flip ? "is-flip" : ""}`}>
      <div className="catalogue-shot catalogue-shot-ph" aria-hidden="true">
        <span>Photo</span>
      </div>
      <div className="catalogue-card-body">
        <p className="catalogue-sku">{find.sku}</p>
        <h3>{find.title}</h3>
        <p className="catalogue-short">{find.short}</p>
        <ul>
          {find.features.map((line) => (
            <li key={`${find.id}-${line}`}>{line}</li>
          ))}
        </ul>
        <p className="catalogue-price">{find.priceLabel}</p>
      </div>
    </article>
  );
}

function EmptySeat() {
  return (
    <article className="catalogue-card is-empty is-flip">
      <div className="catalogue-shot catalogue-shot-ph" aria-hidden="true">
        <span>Photo</span>
      </div>
      <div className="catalogue-card-body">
        <p className="catalogue-sku">AAT-—</p>
        <h3>Next find</h3>
        <p className="catalogue-short">This seat waits for the next product.</p>
      </div>
    </article>
  );
}
