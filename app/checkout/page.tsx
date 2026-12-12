"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { api, shippingCost, type HouseAddress, type StoreMeta } from "@/lib/api";
import type { Product } from "@/lib/types";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { useCurrency } from "@/lib/currency";
import { Field, FormNotice } from "@/components/FormField";
import { copy, emailError, phoneError, pinError, requiredError } from "@/lib/validate";
import { PageHeader } from "@/components/PageHeader";
import { STATES } from "@/lib/india";

const FALLBACK_META: StoreMeta = {
  announcement: "",
  freeShippingAt: 999,
  shippingFee: 79,
  tagline: "Stay Weird. Stay Aatrangi."
};

export default function CheckoutPage() {
  const { cart, clear, toast } = useStore();
  const { user } = useSession();
  const { money, currency, inrPerSgd } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<StoreMeta>(FALLBACK_META);
  const [doors, setDoors] = useState<HouseAddress[]>([]);
  const [doorId, setDoorId] = useState<string>("");
  const [done, setDone] = useState<{ id: string; total: number } | null>(null);
  const [shipMethod, setShipMethod] = useState<"standard" | "express">("standard");
  const [payMethod, setPayMethod] = useState<"card" | "upi" | "cod">("card");
  const [sameBilling, setSameBilling] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    Promise.all([api.products(), api.meta()])
      .then(([p, m]) => {
        setProducts(p.products);
        setMeta(m);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setDoors([]);
      setDoorId("");
      return;
    }
    api
      .addresses()
      .then((r) => {
        setDoors(r.addresses);
        const pick = r.addresses.find((d) => d.isDefault) || r.addresses[0];
        setDoorId(pick?.id || "");
      })
      .catch(() => {
        setDoors([]);
        setDoorId("");
      });
  }, [user]);

  const door = doors.find((d) => d.id === doorId);

  const lines = cart
    .map((row) => {
      const product = products.find((p) => p.id === row.id);
      return product ? { ...row, product, line: product.price * row.qty, mrp: product.originalPrice * row.qty } : null;
    })
    .filter(Boolean) as { id: string; qty: number; product: Product; line: number; mrp: number }[];
  const subtotal = lines.reduce((n, l) => n + l.line, 0);
  const savings = Math.max(0, lines.reduce((n, l) => n + l.mrp, 0) - subtotal);
  const shipping = shippingCost(subtotal, meta, shipMethod);
  const total = subtotal + shipping;
  const away = shipMethod === "standard" ? Math.max(0, meta.freeShippingAt - subtotal) : 0;

  function clearField(name: string) {
    setFormError("");
    setErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const shippingDetails = {
      name: String(fd.get("name") || ""),
      email: String(fd.get("email") || ""),
      phone: String(fd.get("phone") || ""),
      address: String(fd.get("address") || ""),
      address2: String(fd.get("address2") || ""),
      city: String(fd.get("city") || ""),
      state: String(fd.get("state") || ""),
      pin: String(fd.get("pin") || ""),
      country: String(fd.get("country") || "India")
    };
    const next: Record<string, string> = {};
    const mailErr = emailError(shippingDetails.email);
    if (mailErr) next.email = mailErr;
    const telErr = phoneError(shippingDetails.phone);
    if (telErr) next.phone = telErr;
    for (const [key, label] of [
      ["name", "full name"],
      ["address", "address"],
      ["city", "city"],
      ["state", "state"]
    ] as const) {
      const msg = requiredError(shippingDetails[key], label);
      if (msg) next[key] = key === "state" ? copy.state : msg;
    }
    const pinErr = pinError(shippingDetails.pin);
    if (pinErr) next.pin = pinErr;

    const billing = sameBilling
      ? undefined
      : {
          name: String(fd.get("bill_name") || ""),
          phone: String(fd.get("bill_phone") || ""),
          address: String(fd.get("bill_address") || ""),
          address2: String(fd.get("bill_address2") || ""),
          city: String(fd.get("bill_city") || ""),
          state: String(fd.get("bill_state") || ""),
          pin: String(fd.get("bill_pin") || ""),
          country: String(fd.get("bill_country") || "India")
        };
    if (billing) {
      const bName = requiredError(billing.name, "billing name");
      if (bName) next.bill_name = bName;
      if (billing.phone && phoneError(billing.phone)) next.bill_phone = copy.phone;
      const bAddr = requiredError(billing.address, "billing address");
      if (bAddr) next.bill_address = bAddr;
      const bCity = requiredError(billing.city, "city");
      if (bCity) next.bill_city = bCity;
      if (!billing.state) next.bill_state = copy.state;
      const bPin = pinError(billing.pin);
      if (bPin) next.bill_pin = bPin;
    }

    setErrors(next);
    if (Object.keys(next).length) {
      setFormError("A few lines still need love before we can place this.");
      requestAnimationFrame(() => document.querySelector(".is-invalid")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    setFormError("");
    setPlacing(true);
    try {
      const r = await api.checkout({
        ...shippingDetails,
        notes: String(fd.get("notes") || ""),
        shippingMethod: shipMethod,
        paymentMethod: payMethod,
        billingSame: sameBilling,
        billing,
        items: cart
      });
      clear();
      setDone({ id: r.order.id, total: r.order.total });
      toast("Order placed — in this universe.");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : copy.generic);
    } finally {
      setPlacing(false);
    }
  }

  if (done) {
    return (
      <div className="page-wrap py-16">
        <PageHeader />
        <div className="old-frame mx-auto max-w-xl overflow-hidden text-center">
          <span className="zz" aria-hidden="true" />
          <div className="p-8 sm:p-10">
            <span className="stamp">placed</span>
            <h1 className="mt-4 text-4xl sm:text-5xl">Order {done.id}</h1>
            <span className="wavy mx-auto" aria-hidden="true" />
            <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">
              Demo checkout only — no payment was taken. Your bag is cleared and the order is saved, including shipping and billing.
            </p>
            <p className="mt-3 font-[family-name:var(--font-caveat)] text-3xl text-plum">{money(done.total)}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={`/track?id=${encodeURIComponent(done.id)}`} className="btn-blob btn-plum">Track order</Link>
              <Link href="/shop" className="btn-blob btn-ghost">keep discovering</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="page-wrap pb-20 pt-4">
        <PageHeader>
          <p className="kicker">Checkout</p>
          <h1 className="text-4xl sm:text-5xl">Your bag is empty.</h1>
        </PageHeader>
        <span className="wavy" aria-hidden="true" />
        <p className="mt-4 text-ink/65">Add a find, then we’ll talk shipping.</p>
        <Link href="/shop" className="btn-blob btn-plum mt-6">Shop finds</Link>
      </div>
    );
  }

  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">Almost yours</p>
        <h1 className="mb-2 text-4xl sm:text-5xl">Checkout</h1>
        <span className="wavy" aria-hidden="true" />
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/65">
          Demo only — we won’t charge a card. Fill the house details so the order knows where to pretend to go.
        </p>
      </PageHeader>

      <form key={door?.id || user?.id || "guest"} noValidate onSubmit={onSubmit} className="mt-8 grid items-start gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <div className="grid gap-5">
          {formError && <FormNotice>{formError}</FormNotice>}
          <Panel step="01" title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" name="email" type="email" defaultValue={user?.email || ""} autoComplete="email" error={errors.email} onChange={() => clearField("email")} />
              <Field label="Phone" name="phone" type="tel" defaultValue={door?.phone || user?.phone || ""} autoComplete="tel" error={errors.phone} onChange={() => clearField("phone")} />
            </div>
          </Panel>

          <Panel step="02" title="Shipping address">
            {user && (
              <div className="grid gap-2">
                {doors.length > 0 ? (
                  <>
                    <p className="font-[family-name:var(--font-caveat)] text-xl text-plum">Knock on a saved door</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {doors.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          className={`house-postcard text-left ${doorId === d.id ? "is-default" : ""}`}
                          onClick={() => setDoorId(d.id)}
                        >
                          <span className="stamp">{d.isDefault ? "default" : d.label.toLowerCase()}</span>
                          <p className="house-postcard-label">{d.label}</p>
                          <address>{d.address}, {d.city}</address>
                        </button>
                      ))}
                    </div>
                    <Link href="/account?room=doors" className="font-[family-name:var(--font-caveat)] text-lg text-coral underline decoration-mustard underline-offset-4">
                      Retouch doors in your corner
                    </Link>
                  </>
                ) : (
                  <p className="text-sm text-ink/60">
                    No doors pinned yet. Fill this slip, or{" "}
                    <Link href="/account?room=doors" className="text-plum underline decoration-mustard underline-offset-4">add one in your corner</Link>.
                  </p>
                )}
              </div>
            )}
            <Field label="Full name" name="name" defaultValue={door?.name || user?.name || ""} autoComplete="name" error={errors.name} onChange={() => clearField("name")} />
            <Field label="Address line 1" name="address" autoComplete="address-line1" placeholder="House, street, area" defaultValue={door?.address || ""} error={errors.address} onChange={() => clearField("address")} />
            <Field label="Address line 2" name="address2" autoComplete="address-line2" placeholder="Landmark, apartment (optional)" defaultValue={door?.address2 || ""} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City" name="city" autoComplete="address-level2" defaultValue={door?.city || ""} error={errors.city} onChange={() => clearField("city")} />
              <Field label="State" name="state" as="select" defaultValue={door?.state || ""} error={errors.state} onChange={() => clearField("state")}>
                <option value="" disabled>Select state</option>
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="PIN code" name="pin" autoComplete="postal-code" defaultValue={door?.pin || ""} error={errors.pin} onChange={() => clearField("pin")} />
              <Field label="Country" name="country" as="select" defaultValue={door?.country || "India"}>
                <option>India</option>
              </Field>
            </div>
          </Panel>

          <Panel step="03" title="Shipping method">
            <label className={`flex cursor-pointer items-start gap-3 border p-3 ${shipMethod === "standard" ? "border-plum bg-cream" : "border-plum/20"}`}>
              <input type="radio" name="ship" checked={shipMethod === "standard"} onChange={() => setShipMethod("standard")} className="mt-1" />
              <span className="flex-1">
                <strong className="font-hand text-xl text-plum">Standard</strong>
                <p className="text-sm text-ink/60">2–4 days. Free above {money(meta.freeShippingAt)}, else {money(meta.shippingFee)}.</p>
              </span>
              <b className="text-plum">{shippingCost(subtotal, meta, "standard") ? money(shippingCost(subtotal, meta, "standard")) : "Free"}</b>
            </label>
            <label className={`flex cursor-pointer items-start gap-3 border p-3 ${shipMethod === "express" ? "border-plum bg-cream" : "border-plum/20"}`}>
              <input type="radio" name="ship" checked={shipMethod === "express"} onChange={() => setShipMethod("express")} className="mt-1" />
              <span className="flex-1">
                <strong className="font-hand text-xl text-plum">Express</strong>
                <p className="text-sm text-ink/60">1–2 days. A little faster, a little mustard.</p>
              </span>
              <b className="text-plum">{money(149)}</b>
            </label>
          </Panel>

          <Panel step="04" title="Billing details">
            <label className="flex items-center gap-2 text-sm text-ink/75">
              <input type="checkbox" checked={sameBilling} onChange={(e) => setSameBilling(e.target.checked)} />
              Billing address is the same as shipping
            </label>
            {!sameBilling && (
              <div className="grid gap-4">
                <Field label="Billing name" name="bill_name" defaultValue={user?.name || ""} error={errors.bill_name} onChange={() => clearField("bill_name")} />
                <Field label="Billing phone" name="bill_phone" type="tel" defaultValue={user?.phone || ""} error={errors.bill_phone} onChange={() => clearField("bill_phone")} />
                <Field label="Billing address" name="bill_address" error={errors.bill_address} onChange={() => clearField("bill_address")} />
                <Field label="Address line 2" name="bill_address2" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="City" name="bill_city" error={errors.bill_city} onChange={() => clearField("bill_city")} />
                  <Field label="State" name="bill_state" as="select" defaultValue="" error={errors.bill_state} onChange={() => clearField("bill_state")}>
                    <option value="" disabled>Select state</option>
                    {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="PIN code" name="bill_pin" error={errors.bill_pin} onChange={() => clearField("bill_pin")} />
                  <Field label="Country" name="bill_country" as="select" defaultValue="India">
                    <option>India</option>
                  </Field>
                </div>
              </div>
            )}
          </Panel>

          <Panel step="05" title="Payment">
            <p className="text-sm text-ink/60">Demo methods only. Nothing is charged.</p>
            {[
              ["card", "Card", "We’ll pretend the card cleared."],
              ["upi", "UPI", "A demo UPI collect. No QR, no debit."],
              ["cod", "Cash on delivery", "Pay the courier in this imaginary universe."]
            ].map(([id, label, blurb]) => (
              <label key={id} className={`flex cursor-pointer items-start gap-3 border p-3 ${payMethod === id ? "border-plum bg-cream" : "border-plum/20"}`}>
                <input type="radio" name="pay" checked={payMethod === id} onChange={() => setPayMethod(id as typeof payMethod)} className="mt-1" />
                <span>
                  <strong className="font-hand text-xl text-plum">{label}</strong>
                  <p className="text-sm text-ink/60">{blurb}</p>
                </span>
              </label>
            ))}
          </Panel>

          <Panel step="06" title="Order note">
            <Field label="Gift message or delivery note" name="notes" as="textarea" rows={3} placeholder="Leave at the door, hide from the birthday person…" />
          </Panel>
        </div>

        <aside className="old-frame sticky top-24 h-max overflow-hidden">
          <span className="zz zz-coral" aria-hidden="true" />
          <div className="p-5 sm:p-6">
            <h2 className="text-3xl">Order summary</h2>
            <ul className="mt-4 grid gap-3">
              {lines.map((l) => (
                <li key={l.id} className="grid grid-cols-[56px_1fr_auto] items-center gap-3">
                  <img src={l.product.image} alt="" className="h-14 w-14 object-cover ring-1 ring-plum/15" />
                  <div>
                    <p className="font-hand leading-snug text-plum">{l.product.name}</p>
                    <p className="text-xs text-ink/50">Qty {l.qty}</p>
                  </div>
                  <b className="text-sm">{money(l.line)}</b>
                </li>
              ))}
            </ul>
            {shipMethod === "standard" && away > 0 && (
              <p className="mt-4 text-sm text-ink/60">You’re {money(away)} away from free standard shipping.</p>
            )}
            {shipMethod === "standard" && away === 0 && subtotal > 0 && (
              <p className="mt-4 text-sm text-green">Free standard shipping unlocked.</p>
            )}
            <div className="mt-4 border-t border-plum/10 pt-3 text-sm">
              <Row k="Subtotal" v={money(subtotal)} />
              {savings > 0 && <Row k="Discount" v={`− ${money(savings)}`} />}
              <Row k={shipMethod === "express" ? "Express shipping" : "Shipping"} v={shipping ? money(shipping) : "Free"} />
              <Row k="Tax" v="Included" />
              <div className="mt-2 flex justify-between text-lg font-extrabold text-plum">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
            </div>
            <button className="btn-blob btn-plum btn-block mt-5" disabled={placing || lines.length === 0}>
              {placing ? "Placing…" : "Place demo order"}
            </button>
            <p className="mt-3 text-center text-xs text-ink/45">By placing, you agree this is a sample store. No real shipment, no real charge.</p>
            {currency === "SGD" && (
              <p className="mt-2 text-center font-[family-name:var(--font-caveat)] text-lg leading-snug text-plum/70">
                Packed in rupees. Shown in Singapore dollars at ₹{inrPerSgd} = S$1.
              </p>
            )}
          </div>
        </aside>
      </form>
    </div>
  );
}

function Panel({ step, title, children }: { step: string; title: string; children: React.ReactNode }) {
  return (
    <section className="old-frame overflow-hidden">
      <span className="zz" aria-hidden="true" />
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-2xl sm:text-3xl">{title}</h2>
          <span className="stamp">{step}</span>
        </div>
        <div className="mt-5 grid gap-4">{children}</div>
      </div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between py-1">
      <span>{k}</span>
      <span>{v}</span>
    </div>
  );
}
