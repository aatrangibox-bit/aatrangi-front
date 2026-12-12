import Link from "next/link";

type Variant = "stacked" | "horizontal" | "light";

const SRC: Record<Variant, string> = {
  stacked: "/images/logo/logo-stacked.png",
  horizontal: "/images/logo/logo-horizontal.png",
  light: "/images/logo/logo-light.png"
};

export function Logo({
  variant = "horizontal",
  className = "",
  href = "/"
}: {
  variant?: Variant;
  className?: string;
  href?: string | null;
}) {
  const img = (
    <img
      src={SRC[variant]}
      alt="Aatrangi — Stay Weird. Stay Aatrangi."
      className={`${variant === "light" ? "logo-footer" : "site-logo"} ${className}`}
    />
  );
  if (href === null) return img;
  return (
    <Link href={href} className="inline-flex shrink-0 items-center" aria-label="Aatrangi home">
      {img}
    </Link>
  );
}
