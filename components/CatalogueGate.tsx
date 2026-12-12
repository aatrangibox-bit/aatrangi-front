"use client";

import { usePathname } from "next/navigation";

export function CatalogueGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/catalogue")) return null;
  return <>{children}</>;
}
