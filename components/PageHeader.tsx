"use client";

import { Suspense } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

export function PageHeader({
  children,
  extra
}: {
  children?: React.ReactNode;
  extra?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div className="page-head-copy">{children}</div>
      <div className="page-head-aside">
        <Suspense fallback={null}>
          <Breadcrumbs />
        </Suspense>
        {extra}
      </div>
    </div>
  );
}
