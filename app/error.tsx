"use client";

import { PageHeader } from "@/components/PageHeader";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page-wrap py-16 text-center">
      <PageHeader />
      <h1 className="h-display mt-8 text-4xl font-extrabold text-plum">Something went aatrangi.</h1>
      <p className="mx-auto my-4 max-w-md text-ink/65">The storefront could not load. Make sure the Node API is running on port 4000, then try again.</p>
      <button className="rounded-full bg-plum px-6 py-3 font-bold text-cream" onClick={reset}>Try again</button>
    </div>
  );
}
