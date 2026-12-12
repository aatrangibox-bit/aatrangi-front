"use client";

import { useCurrency } from "@/lib/currency";
import { useStore } from "@/lib/store";
import type { Currency } from "@/lib/money";

export function PurseSwitch({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useCurrency();
  const { toast } = useStore();

  function pick(next: Currency) {
    if (next === currency) return;
    setCurrency(next);
    toast(next === "SGD" ? "✦ The till now speaks Singapore dollars." : "✦ Back to rupees.");
  }

  return (
    <div className={`purse ${compact ? "purse-sm" : ""}`} role="group" aria-label="Which notes">
      <button
        type="button"
        className={`purse-note ${currency === "INR" ? "is-on" : ""}`}
        aria-pressed={currency === "INR"}
        title="Indian rupee"
        onClick={() => pick("INR")}
      >
        ₹
      </button>
      <button
        type="button"
        className={`purse-note ${currency === "SGD" ? "is-on" : ""}`}
        aria-pressed={currency === "SGD"}
        title="Singapore dollar"
        onClick={() => pick("SGD")}
      >
        S$
      </button>
    </div>
  );
}
