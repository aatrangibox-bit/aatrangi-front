"use client";

import { FormEvent, useEffect, useState } from "react";
import { api, type Order } from "@/lib/api";
import { Field, FormNotice } from "@/components/FormField";
import { copy, requiredError } from "@/lib/validate";
import { PageHeader } from "@/components/PageHeader";
import { useCurrency } from "@/lib/currency";

export default function TrackPage() {
  const [id, setId] = useState("");
  const [note, setNote] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const { money } = useCurrency();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("id");
    if (!q) return;
    setId(q);
    lookup(q);
  }, []);

  async function lookup(orderId: string) {
    const r = await api.track(orderId);
    if (r.found && r.order) {
      setOrder(r.order);
      setNote("");
      setFieldError("");
    } else {
      setOrder(null);
      setNote(r.note || "That order isn’t in this universe yet.");
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const msg = requiredError(id, "order ID") || (id.trim().length < 3 ? copy.order : "");
    if (msg) {
      setFieldError(msg);
      setNote("");
      setOrder(null);
      return;
    }
    setFieldError("");
    await lookup(id);
  }

  return (
    <div className="page-wrap pb-16">
      <PageHeader>
        <p className="kicker">Follow the parcel</p>
        <h1 className="text-4xl sm:text-5xl">Track order</h1>
        <span className="wavy" aria-hidden="true" />
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/65">
          Enter a demo order ID. Any placed checkout ID will resolve from the house books.
        </p>
      </PageHeader>

      <form noValidate onSubmit={onSubmit} className="old-frame mt-8 max-w-md overflow-hidden">
        <span className="zz" aria-hidden="true" />
        <div className="grid gap-4 p-5 sm:p-6">
          <Field
            label="Order ID"
            name="id"
            value={id}
            placeholder="AAT-1024"
            error={fieldError}
            onChange={(e) => {
              setId(e.target.value);
              setFieldError("");
              setNote("");
            }}
          />
          {note && <FormNotice>{note}</FormNotice>}
          <button className="btn-blob btn-plum btn-block">Track</button>
        </div>
      </form>

      {order && (
        <div className="old-frame mt-6 max-w-lg overflow-hidden p-5">
          <span className="zz" aria-hidden="true" />
          <div className="flex justify-between gap-3">
            <strong className="font-hand text-2xl text-plum">{order.id}</strong>
            <span className="stamp">{order.status}</span>
          </div>
          <p className="mt-1 text-sm text-ink/55">{new Date(order.created_at).toLocaleString("en-IN")}</p>
          {(order.address || order.city) && (
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              <strong className="text-plum">Ship to</strong><br />
              {order.name}<br />
              {order.address}{order.address2 ? `, ${order.address2}` : ""}<br />
              {[order.city, order.state, order.pin].filter(Boolean).join(", ")}
              {order.country ? `, ${order.country}` : ""}
            </p>
          )}
          {order.shippingMethod && (
            <p className="mt-2 text-sm text-ink/60">
              {order.shippingMethod === "express" ? "Express" : "Standard"} shipping
              {order.paymentMethod ? ` · ${order.paymentMethod === "cod" ? "Cash on delivery" : order.paymentMethod.toUpperCase()}` : ""}
            </p>
          )}
          <ul className="mt-3 grid gap-1 text-sm">
            {order.lines.map((l, i) => (
              <li key={`${l.name}-${i}`} className="flex justify-between">
                <span>{l.name} × {l.qty}</span>
                {l.lineTotal != null && <b>{money(l.lineTotal)}</b>}
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between font-extrabold text-plum"><span>Total</span><span>{money(order.total)}</span></p>
        </div>
      )}
    </div>
  );
}
