import type { Metadata, Viewport } from "next";
import { Caveat, Cormorant_Garamond, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { SessionProvider } from "@/lib/session";
import { CurrencyProvider } from "@/lib/currency";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HouseDock } from "@/components/HouseDock";
import { WhatsAppPing } from "@/components/WhatsAppPing";
import { CatalogueGate } from "@/components/CatalogueGate";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"]
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["500", "600", "700"]
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  weight: ["500", "600", "700"]
});

const noto = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto",
  weight: ["600", "700"]
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Aatrangi — Unique Finds, Quirky Gifts & More",
  description: "Discover unique, quirky and gift-worthy products at Aatrangi. Stay Weird. Stay Aatrangi.",
  openGraph: {
    title: "Aatrangi — Unique Finds, Quirky Gifts & More",
    description: "Discover unique, quirky and gift-worthy products at Aatrangi. Stay Weird. Stay Aatrangi.",
    images: ["/images/logo/icon.png"]
  },
  icons: { icon: "/images/logo/favicon.png" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${cormorant.variable} ${caveat.variable} ${noto.variable}`}>
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">
        <StoreProvider>
          <CurrencyProvider>
            <SessionProvider>
              <CatalogueGate>
                <Header />
              </CatalogueGate>
              <main className="site-main">{children}</main>
              <CatalogueGate>
                <Footer />
                <HouseDock />
                <WhatsAppPing />
              </CatalogueGate>
            </SessionProvider>
          </CurrencyProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
