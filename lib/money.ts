export type Currency = "INR" | "SGD";

export const CURRENCIES: Record<
  Currency,
  { id: Currency; symbol: string; label: string; locale: string }
> = {
  INR: { id: "INR", symbol: "₹", label: "Indian rupee", locale: "en-IN" },
  SGD: { id: "SGD", symbol: "S$", label: "Singapore dollar", locale: "en-SG" }
};

export const DEFAULT_INR_PER_SGD = 62;
export const CURRENCY_KEY = "aatrangi_currency";

export function parseCurrency(value: string | null | undefined): Currency {
  return value === "SGD" ? "SGD" : "INR";
}

export function formatMoney(inrAmount: number, currency: Currency = "INR", inrPerSgd = DEFAULT_INR_PER_SGD) {
  const n = Number(inrAmount) || 0;
  if (currency === "SGD") {
    const rate = inrPerSgd > 0 ? inrPerSgd : DEFAULT_INR_PER_SGD;
    return (
      "S$" +
      (n / rate).toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    );
  }
  return "₹" + n.toLocaleString("en-IN");
}
