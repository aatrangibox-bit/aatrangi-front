import Link from "next/link";
import type { VendorMark } from "@/lib/types";

export function KeeperMark({
  vendor,
  className = ""
}: {
  vendor?: VendorMark | null;
  className?: string;
}) {
  if (!vendor) return null;
  return (
    <p className={`keeper-mark ${className}`.trim()}>
      Kept by{" "}
      <Link href={`/vendor/${vendor.id}`} className="keeper-name">
        {vendor.name}
      </Link>
      {vendor.city ? <span className="keeper-city"> · {vendor.city}</span> : null}
    </p>
  );
}
