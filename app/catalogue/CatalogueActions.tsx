"use client";

import { HOUSE_CATALOGUE } from "@/lib/catalogue";
import { HOUSE_WHATSAPP } from "@/lib/house";

export function CatalogueActions() {
  return (
    <div className="catalogue-actions">
      <p className="catalogue-actions-note">Share the PDF, or print this sheet from the browser.</p>
      <div className="catalogue-actions-row">
        <a className="btn-blob" href={HOUSE_CATALOGUE.file} download target="_blank" rel="noreferrer">
          Download the PDF
        </a>
        <button type="button" className="btn-blob btn-ghost" onClick={() => window.print()}>
          Print this sheet
        </button>
        <a className="btn-blob btn-ghost" href={HOUSE_WHATSAPP.giftHref} target="_blank" rel="noreferrer">
          WhatsApp a quote
        </a>
        <a className="catalogue-back" href="/shop">
          Back to the stall
        </a>
      </div>
    </div>
  );
}
