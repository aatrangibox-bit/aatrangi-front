"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

export function ProductViewTracker({ id }: { id: string }) {
  const { view } = useStore();
  useEffect(() => {
    view(id);
    // view uses a functional state update; only re-track when the product changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return null;
}
