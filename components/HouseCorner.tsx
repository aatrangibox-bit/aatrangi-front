"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, type AuthUser, type HouseAddress, type Order } from "@/lib/api";
import { Field, FormNotice } from "@/components/FormField";
import { PageHeader } from "@/components/PageHeader";
import { HouseAsk } from "@/components/HouseAsk";
import { STATES } from "@/lib/india";
import { useCurrency } from "@/lib/currency";
import { copy, emailError, phoneOptionalError, pinError, requiredError } from "@/lib/validate";

type Room = "welcome" | "nameplate" | "doors" | "slips" | "key";

const ROOMS: { id: Room; title: string; note: string }[] = [
  { id: "welcome", title: "Welcome desk", note: "The house corner" },
  { id: "nameplate", title: "Nameplate", note: "Edit who you are" },
  { id: "doors", title: "Doors", note: "Manage addresses" },
  { id: "slips", title: "Packing slips", note: "Manage orders" },
  { id: "key", title: "House key", note: "Change the lock" }
];

const LABELS = ["Home", "Work", "Gift", "Studio", "Other"];

export function HouseCorner({
  user,
  logout,
  applyUser
}: {
  user: AuthUser;
  logout: () => void;
  applyUser: (user: AuthUser) => void;
}) {
  const search = useSearchParams();
  const asked = search.get("room") as Room | null;
  const [room, setRoom] = useState<Room>(ROOMS.some((r) => r.id === asked) ? asked! : "welcome");
  const [orders, setOrders] = useState<Order[]>([]);
  const [doors, setDoors] = useState<HouseAddress[]>([]);

  useEffect(() => {
    if (asked && ROOMS.some((r) => r.id === asked)) setRoom(asked);
  }, [asked]);

  useEffect(() => {
    api.myOrders().then((r) => setOrders(r.orders)).catch(() => setOrders([]));
    api.addresses().then((r) => setDoors(r.addresses)).catch(() => setDoors([]));
  }, []);

  const first = user.name.split(" ")[0];
  const current = ROOMS.find((r) => r.id === room)!;

  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">Your corner of the house</p>
        <h1 className="mb-2 text-4xl sm:text-5xl">Hey, {first}.</h1>
      </PageHeader>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-ink/65">
        Not a dashboard — a hallway. Pick a door: nameplate, addresses, packing slips, or the house key.
      </p>

      <section className="house-corner">
        <aside className="house-doors">
          <span className="house-doors-clip" aria-hidden="true" />
          <p className="house-doors-kicker">Doors in this corner</p>
          <ul className="house-doors-list">
            {ROOMS.map((r) => (
              <li key={r.id}>
                <button type="button" className={`house-door ${room === r.id ? "is-on" : ""}`} onClick={() => setRoom(r.id)}>
                  <strong>{r.title}</strong>
                  <span>{r.note}</span>
                </button>
              </li>
            ))}
          </ul>
          <button className="btn-blob btn-coral mt-4 w-full" onClick={logout}>Leave the house</button>
        </aside>

        <div className="house-room">
          <span className="zz" aria-hidden="true" />
          <div className="house-room-head">
            <div>
              <span className="stamp">{current.id}</span>
              <h2 className="text-3xl sm:text-4xl">{current.title}</h2>
            </div>
          </div>

          {room === "welcome" && (
            <WelcomeRoom user={user} orders={orders} doors={doors} go={setRoom} />
          )}
          {room === "nameplate" && <NameplateRoom user={user} applyUser={applyUser} />}
          {room === "doors" && <DoorsRoom doors={doors} setDoors={setDoors} user={user} />}
          {room === "slips" && <SlipsRoom orders={orders} setOrders={setOrders} />}
          {room === "key" && <KeyRoom />}
        </div>
      </section>
    </div>
  );
}

function WelcomeRoom({
  user,
  orders,
  doors,
  go
}: {
  user: AuthUser;
  orders: Order[];
  doors: HouseAddress[];
  go: (room: Room) => void;
}) {
  const latest = orders[0];
  const home = doors.find((d) => d.isDefault) || doors[0];
  return (
    <>
      <p className="house-room-note">
        Saved finds stay in this browser. Orders and doors live with the house, so they follow you after a refresh.
      </p>
      <p className="mt-3 font-[family-name:var(--font-caveat)] text-2xl text-plum">{user.email}</p>
      <div className="house-welcome-grid">
        <article className="house-tile">
          <span className="stamp">nameplate</span>
          <h3>{user.name}</h3>
          <p>{user.phone || "No phone on the plate yet."}</p>
          <button type="button" className="btn-blob btn-plum" onClick={() => go("nameplate")}>Edit profile</button>
        </article>
        <article className="house-tile">
          <span className="stamp">door</span>
          <h3>{home ? home.label : "No door yet"}</h3>
          <p>{home ? `${home.address}, ${home.city}` : "Add a house, studio, or gift drop."}</p>
          <button type="button" className="btn-blob btn-ghost" onClick={() => go("doors")}>Manage addresses</button>
        </article>
        <article className="house-tile">
          <span className="stamp">slips</span>
          <h3>{orders.length ? `${orders.length} packing slip${orders.length === 1 ? "" : "s"}` : "No parcels yet"}</h3>
          <p>{latest ? `Latest ${latest.id} · ${latest.status}` : "The bag is still the first chapter."}</p>
          <button type="button" className="btn-blob btn-ghost" onClick={() => go("slips")}>Manage orders</button>
        </article>
        <article className="house-tile">
          <span className="stamp">keepsakes</span>
          <h3>Wall & bag</h3>
          <p>Pinned finds and the packing table still wink from this browser.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/wishlist" className="btn-blob btn-plum">Keepsake wall</Link>
            <Link href="/cart" className="btn-blob btn-ghost">Packing table</Link>
          </div>
        </article>
      </div>
    </>
  );
}

function NameplateRoom({ user, applyUser }: { user: AuthUser; applyUser: (user: AuthUser) => void }) {
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  function clearField(name: string) {
    setError("");
    setOk("");
    setFieldErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "");
    const email = String(fd.get("email") || "");
    const phone = String(fd.get("phone") || "");
    const next: Record<string, string> = {};
    const nameErr = requiredError(name, "name");
    if (nameErr) next.name = nameErr;
    const mailErr = emailError(email);
    if (mailErr) next.email = mailErr;
    const telErr = phoneOptionalError(phone);
    if (telErr) next.phone = telErr;
    setFieldErrors(next);
    if (Object.keys(next).length) {
      setError("A few lines still need love before we can retouch the plate.");
      setOk("");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await api.updateMe({ name: name.trim(), email: email.trim(), phone: phone.trim() });
      applyUser(r.user);
      setOk("The nameplate has been retouched.");
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="house-room-note">This is who the house calls you. Checkout will borrow the name and email like a good host.</p>
      <form noValidate onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        {error && <div className="sm:col-span-2"><FormNotice>{error}</FormNotice></div>}
        {ok && <div className="sm:col-span-2"><FormNotice kind="ok">{ok}</FormNotice></div>}
        <Field label="Name on the plate" name="name" autoComplete="name" defaultValue={user.name} error={fieldErrors.name} onChange={() => clearField("name")} />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={user.email} error={fieldErrors.email} onChange={() => clearField("email")} />
        <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" defaultValue={user.phone || ""} error={fieldErrors.phone} onChange={() => clearField("phone")} />
        <div className="sm:col-span-2">
          <button className="btn-blob btn-plum" disabled={busy}>{busy ? "Saving…" : "Retouch the plate"}</button>
        </div>
      </form>
    </>
  );
}

function emptyDoor(user: AuthUser): Omit<HouseAddress, "id"> {
  return {
    label: "Home",
    name: user.name,
    phone: user.phone || "",
    address: "",
    address2: "",
    city: "",
    state: "",
    pin: "",
    country: "India",
    isDefault: false
  };
}

function DoorsRoom({
  doors,
  setDoors,
  user
}: {
  doors: HouseAddress[];
  setDoors: (doors: HouseAddress[]) => void;
  user: AuthUser;
}) {
  const [editing, setEditing] = useState<HouseAddress | "new" | null>(null);
  const [pendingOff, setPendingOff] = useState<HouseAddress | null>(null);
  const [busyOff, setBusyOff] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const draft = useMemo(() => (editing && editing !== "new" ? editing : emptyDoor(user)), [editing, user]);

  function clearField(name: string) {
    setError("");
    setFieldErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  }

  async function reload() {
    const r = await api.addresses();
    setDoors(r.addresses);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      label: String(fd.get("label") || "Home"),
      name: String(fd.get("name") || ""),
      phone: String(fd.get("phone") || ""),
      address: String(fd.get("address") || ""),
      address2: String(fd.get("address2") || ""),
      city: String(fd.get("city") || ""),
      state: String(fd.get("state") || ""),
      pin: String(fd.get("pin") || ""),
      country: String(fd.get("country") || "India"),
      isDefault: fd.get("isDefault") === "on"
    };
    const next: Record<string, string> = {};
    if (requiredError(body.name, "name")) next.name = requiredError(body.name, "name");
    if (requiredError(body.address, "address")) next.address = requiredError(body.address, "address");
    if (requiredError(body.city, "city")) next.city = requiredError(body.city, "city");
    if (!body.state) next.state = copy.state;
    const pinErr = pinError(body.pin);
    if (pinErr) next.pin = pinErr;
    const telErr = phoneOptionalError(body.phone);
    if (telErr) next.phone = telErr;
    setFieldErrors(next);
    if (Object.keys(next).length) {
      setError("A few lines still need love before we can pin this door.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (editing && editing !== "new") await api.updateAddress(editing.id, body);
      else await api.createAddress(body);
      await reload();
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    } finally {
      setBusy(false);
    }
  }

  async function makeDefault(id: string) {
    try {
      await api.defaultAddress(id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    }
  }

  async function remove(id: string) {
    setBusyOff(true);
    try {
      await api.deleteAddress(id);
      await reload();
      if (editing && editing !== "new" && editing.id === id) setEditing(null);
      setPendingOff(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    } finally {
      setBusyOff(false);
    }
  }

  return (
    <>
      <p className="house-room-note">
        Five doors is plenty. Checkout will pre-fill the default one — Home, Work, a gift drop, whatever you pin.
      </p>
      {error && !editing && <div className="mt-4"><FormNotice>{error}</FormNotice></div>}

      {doors.length === 0 && !editing && (
        <div className="house-empty">
          <span className="stamp">empty hallway</span>
          <p>No doors on this house yet.</p>
          <p className="mt-1 text-sm text-ink/60">Pin a street so packing slips know where to pretend to go.</p>
        </div>
      )}

      {doors.length > 0 && !editing && (
        <div className="house-postcards">
          {doors.map((door) => (
            <article key={door.id} className={`house-postcard ${door.isDefault ? "is-default" : ""}`}>
              <span className="stamp">{door.isDefault ? "default" : door.label.toLowerCase()}</span>
              <p className="house-postcard-label">{door.label}</p>
              <address>
                {door.name}<br />
                {door.address}{door.address2 ? `, ${door.address2}` : ""}<br />
                {door.city}{door.state ? `, ${door.state}` : ""} {door.pin}<br />
                {door.country}
                {door.phone ? <><br />{door.phone}</> : null}
              </address>
              <div className="house-postcard-acts">
                <button type="button" className="btn-blob btn-ghost" onClick={() => { setEditing(door); setError(""); }}>Retouch</button>
                {!door.isDefault && <button type="button" className="btn-blob btn-plum" onClick={() => makeDefault(door.id)}>Knock here first</button>}
                <button type="button" className="btn-blob btn-coral" onClick={() => { setPendingOff(door); setError(""); }}>Take off</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!editing && doors.length < 5 && (
        <button type="button" className="btn-blob btn-plum mt-5" onClick={() => { setEditing("new"); setError(""); }}>
          Pin a new door
        </button>
      )}

      {editing && (
        <form key={editing === "new" ? "new" : editing.id} noValidate onSubmit={onSubmit} className="mt-5 grid gap-4">
          {error && <FormNotice>{error}</FormNotice>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="What we call this door" name="label" as="select" defaultValue={draft.label} onChange={() => clearField("label")}>
              {LABELS.map((l) => <option key={l}>{l}</option>)}
            </Field>
            <Field label="Name at the door" name="name" defaultValue={draft.name} error={fieldErrors.name} onChange={() => clearField("name")} />
          </div>
          <Field label="Street" name="address" defaultValue={draft.address} error={fieldErrors.address} onChange={() => clearField("address")} />
          <Field label="Landmark (optional)" name="address2" defaultValue={draft.address2 || ""} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" name="city" defaultValue={draft.city} error={fieldErrors.city} onChange={() => clearField("city")} />
            <Field label="State" name="state" as="select" defaultValue={draft.state || ""} error={fieldErrors.state} onChange={() => clearField("state")}>
              <option value="" disabled>Select state</option>
              {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="PIN" name="pin" defaultValue={draft.pin} error={fieldErrors.pin} onChange={() => clearField("pin")} />
            <Field label="Phone (optional)" name="phone" type="tel" defaultValue={draft.phone || ""} error={fieldErrors.phone} onChange={() => clearField("phone")} />
          </div>
          <Field label="Country" name="country" as="select" defaultValue={draft.country || "India"}>
            <option>India</option>
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink/75">
            <input type="checkbox" name="isDefault" defaultChecked={draft.isDefault || doors.length === 0} />
            Knock on this door first
          </label>
          <div className="flex flex-wrap gap-3">
            <button className="btn-blob btn-plum" disabled={busy}>{busy ? "Pinning…" : "Pin this door"}</button>
            <button type="button" className="btn-blob btn-ghost" onClick={() => setEditing(null)}>Leave it</button>
          </div>
        </form>
      )}
      {pendingOff && (
        <HouseAsk
          title="Take this door off the house?"
          note={`${pendingOff.label} · ${pendingOff.address}, ${pendingOff.city}. Checkout will forget this street unless you pin it again.`}
          confirmLabel="Take it off"
          cancelLabel="Leave it"
          busy={busyOff}
          onConfirm={() => remove(pendingOff.id)}
          onCancel={() => { if (!busyOff) setPendingOff(null); }}
        />
      )}
    </>
  );
}

function SlipsRoom({ orders, setOrders }: { orders: Order[]; setOrders: (orders: Order[]) => void }) {
  const { money } = useCurrency();
  const [pending, setPending] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function cancel(id: string) {
    setBusy(true);
    try {
      const r = await api.cancelOrder(id);
      setOrders(orders.map((o) => (o.id === id ? r.order : o)));
      setPending(null);
      setOk(`Packing slip ${id} stayed on the table.`);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    } finally {
      setBusy(false);
    }
  }

  if (orders.length === 0) {
    return (
      <>
        <p className="house-room-note">Demo checkouts land here. Track them, or send one back to the packing table while it is still “placed”.</p>
        <div className="house-empty">
          <span className="stamp">quiet table</span>
          <p>No packing slips yet.</p>
          <p className="mt-1 text-sm text-ink/60">The bag is the first chapter. Pick something curious.</p>
          <Link href="/shop" className="btn-blob btn-plum mt-4">Explore the stall</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <p className="house-room-note">
        Every demo checkout becomes a mustard packing slip. Cancel only works while the house has not sent it out.
      </p>
      {ok && <div className="mt-4"><FormNotice kind="ok">{ok}</FormNotice></div>}
      {error && <div className="mt-4"><FormNotice>{error}</FormNotice></div>}
      <div className="mt-4 grid gap-3">
        {orders.map((o) => (
          <article key={o.id} className="house-slip">
            <span className="zz zz-sm" aria-hidden="true" />
            <div className="house-slip-top">
              <Link href={`/track?id=${encodeURIComponent(o.id)}`} className="font-hand text-2xl text-plum underline decoration-mustard underline-offset-4">
                {o.id}
              </Link>
              <span className="stamp">{o.status}</span>
            </div>
            <p className="house-slip-meta">{new Date(o.created_at).toLocaleDateString("en-IN")} · {money(o.total)}</p>
            <p className="house-slip-lines">{o.lines.map((l) => `${l.name} × ${l.qty}`).join(" · ")}</p>
            {o.address && (
              <p className="mt-2 text-sm text-ink/55">
                {o.name} · {o.address}{o.city ? `, ${o.city}` : ""} {o.pin || ""}
              </p>
            )}
            <div className="house-slip-acts">
              <Link href={`/track?id=${encodeURIComponent(o.id)}`} className="btn-blob btn-ghost">Follow this parcel</Link>
              {o.status === "placed" && (
                <button type="button" className="btn-blob btn-coral" onClick={() => setPending(o)}>Send it back</button>
              )}
            </div>
          </article>
        ))}
      </div>
      {pending && (
        <HouseAsk
          title="Send this packing slip back?"
          note={`${pending.id} stays on the table. This only works while the parcel is still placed.`}
          confirmLabel="Yes, keep it here"
          cancelLabel="Leave it going"
          busy={busy}
          onConfirm={() => cancel(pending.id)}
          onCancel={() => { if (!busy) setPending(null); }}
        />
      )}
    </>
  );
}

function KeyRoom() {
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  function clearField(name: string) {
    setError("");
    setOk("");
    setFieldErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const current = String(fd.get("current") || "");
    const next = String(fd.get("next") || "");
    const again = String(fd.get("again") || "");
    const errs: Record<string, string> = {};
    if (!current) errs.current = copy.blank("current key");
    if (!next) errs.next = copy.blank("new key");
    else if (next.length < 6) errs.next = copy.password;
    if (again !== next) errs.again = copy.passwordMatch;
    setFieldErrors(errs);
    if (Object.keys(errs).length) {
      setError("A few lines still need love before we can change the lock.");
      setOk("");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await api.changePassword({ current, next });
      setOk(r.message);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <p className="house-room-note">Six characters at least. The old key has to match the lock before we cut a new one.</p>
      <form noValidate onSubmit={onSubmit} className="mt-5 grid max-w-md gap-4">
        {error && <FormNotice>{error}</FormNotice>}
        {ok && <FormNotice kind="ok">{ok}</FormNotice>}
        <Field label="Current key" name="current" type="password" autoComplete="current-password" error={fieldErrors.current} onChange={() => clearField("current")} />
        <Field label="New key" name="next" type="password" autoComplete="new-password" error={fieldErrors.next} onChange={() => clearField("next")} />
        <Field label="New key, once more" name="again" type="password" autoComplete="new-password" error={fieldErrors.again} onChange={() => clearField("again")} />
        <button className="btn-blob btn-plum" disabled={busy}>{busy ? "Changing…" : "Cut a new key"}</button>
      </form>
    </>
  );
}
