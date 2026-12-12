"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import {
  CURRENCY_KEY,
  DEFAULT_INR_PER_SGD,
  formatMoney,
  parseCurrency,
  type Currency
} from "@/lib/money";

type CurrencyStore = {
  currency: Currency;
  inrPerSgd: number;
  setCurrency: (next: Currency) => void;
  money: (inrAmount: number) => string;
};

const Ctx = createContext<CurrencyStore | null>(null);
const listeners = new Set<() => void>();

function readCurrency(): Currency {
  return parseCurrency(localStorage.getItem(CURRENCY_KEY));
}

function subscribeCurrency(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CURRENCY_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function writeCurrency(next: Currency) {
  localStorage.setItem(CURRENCY_KEY, next);
  listeners.forEach((fn) => fn());
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const currency = useSyncExternalStore(subscribeCurrency, readCurrency, () => "INR");
  const [inrPerSgd, setInrPerSgd] = useState(DEFAULT_INR_PER_SGD);

  useEffect(() => {
    api
      .meta()
      .then((m) => {
        if (m.inrPerSgd && m.inrPerSgd > 0) setInrPerSgd(m.inrPerSgd);
      })
      .catch(() => {});
  }, []);

  const value = useMemo<CurrencyStore>(
    () => ({
      currency,
      inrPerSgd,
      setCurrency: writeCurrency,
      money: (inrAmount: number) => formatMoney(inrAmount, currency, inrPerSgd)
    }),
    [currency, inrPerSgd]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCurrency() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCurrency needs CurrencyProvider");
  return ctx;
}

export function Money({ value }: { value: number }) {
  const { money } = useCurrency();
  return <>{money(value)}</>;
}
