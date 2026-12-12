import { HOUSE_WHATSAPP } from "@/lib/house";

export function WhatsAppPing() {
  return (
    <a
      className="house-wa"
      href={HOUSE_WHATSAPP.href}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp the house"
    >
      <WaIcon />
      <span>WhatsApp</span>
    </a>
  );
}

function WaIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M5.2 19.2 6 15.4A7.2 7.2 0 1 1 8.8 18l-3.6 1.2z" strokeLinejoin="round" />
      <path d="M9.2 10.1c.3 1.6 1.6 3 3.2 3.4" strokeLinecap="round" />
    </svg>
  );
}
