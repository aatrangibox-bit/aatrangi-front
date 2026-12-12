"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";

export function ProductActions({ id }: { id: string }) {
  const { add, toggleWish, wish } = useStore();
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const on = wish.includes(id);

  return (
    <div className="find-acts">
      <div className="bag-qty" role="group" aria-label="Quantity">
        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
          −
        </button>
        <span>{qty}</span>
        <button type="button" onClick={() => setQty((q) => q + 1)}>
          +
        </button>
      </div>
      <div className="find-act-row">
        <button type="button" className="btn-blob btn-plum" onClick={() => add(id, qty)}>
          Add to bag
        </button>
        <button
          type="button"
          className="btn-blob btn-coral"
          onClick={() => {
            add(id, qty);
            router.push("/checkout");
          }}
        >
          Pack it now
        </button>
        <button
          type="button"
          className={`stall-heart ${on ? "is-on" : ""}`}
          aria-label={on ? "Unpin from the wall" : "Pin to the wall"}
          onClick={() => toggleWish(id)}
        >
          ❤
        </button>
      </div>
    </div>
  );
}
