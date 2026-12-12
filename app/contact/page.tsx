"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { useSession } from "@/lib/session";
import { Field, FormNotice } from "@/components/FormField";
import { copy, emailError, requiredError } from "@/lib/validate";
import { PageHeader } from "@/components/PageHeader";
import { HOUSE_WHATSAPP } from "@/lib/house";

export default function ContactPage() {
  const { toast } = useStore();
  const { user } = useSession();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function clearField(name: string) {
    setError("");
    setFieldErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "");
    const email = String(fd.get("email") || "");
    const message = String(fd.get("message") || "");
    const next: Record<string, string> = {};
    const nameErr = requiredError(name, "name");
    if (nameErr) next.name = nameErr;
    const mailErr = emailError(email);
    if (mailErr) next.email = mailErr;
    const msgErr = requiredError(message, "message");
    if (msgErr) next.message = msgErr;
    setFieldErrors(next);
    if (Object.keys(next).length) {
      setError("A few lines still need love before we can send this.");
      return;
    }
    try {
      const r = await api.contact({ name, email, message });
      e.currentTarget.reset();
      setSent(true);
      toast(r.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    }
  }

  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">Write to the house</p>
        <h1 className="mb-2 text-4xl sm:text-[2.75rem] lg:text-5xl">
          Say hello. Stay <span lang="hi">अंतरंगी</span>.
        </h1>
      </PageHeader>
      <section className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <span className="wavy" aria-hidden="true" />
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">
            Questions about a find, a gift, or why we refuse to sell ordinary things? This inbox is a demo — we’ll still read it like it matters.
          </p>
          <ul className="mt-8 grid max-w-md gap-3">
            {[
              ["A find", "Ask about a lamp, a box, or something that winked at you."],
              ["A gift", "Tell us who it’s for. We’ll point you somewhere curious."],
              ["The house", "Shipping, returns, or why the zigzag is mustard."]
            ].map(([title, copy]) => (
              <li key={title} className="old-frame flex gap-3 px-4 py-3">
                <span className="font-[family-name:var(--font-caveat)] text-2xl text-coral">✦</span>
                <div>
                  <strong className="font-hand text-xl text-plum">{title}</strong>
                  <p className="text-sm text-ink/60">{copy}</p>
                </div>
              </li>
            ))}
          </ul>
          <a className="house-wa-card mt-6" href={HOUSE_WHATSAPP.href} target="_blank" rel="noreferrer">
            <span className="stamp">ping</span>
            <strong className="font-hand text-2xl text-plum">WhatsApp the house</strong>
            <p>{HOUSE_WHATSAPP.pretty} · still answered like a letter.</p>
          </a>
          <p className="mt-6 text-sm text-ink/50">
            Prefer a map of the house? <Link href="/faq" className="underline decoration-mustard underline-offset-4">FAQs</Link>
            {" · "}
            <Link href="/about" className="underline decoration-mustard underline-offset-4">About</Link>
            {" · "}
            <Link href="/shipping" className="underline decoration-mustard underline-offset-4">Shipping</Link>
          </p>
        </div>

        <div className="old-frame overflow-hidden">
          <span className="zz" aria-hidden="true" />
          {sent ? (
            <div className="p-6 text-center sm:p-10">
              <span className="stamp">noted</span>
              <h2 className="mt-4 text-3xl">We’ve got your note.</h2>
              <p className="mx-auto mt-3 max-w-sm font-[family-name:var(--font-caveat)] text-2xl text-plum">
                Weirdly good replies incoming — in this demo universe.
              </p>
              <button className="btn-blob btn-plum mt-6" onClick={() => setSent(false)}>
                Write another
              </button>
            </div>
          ) : (
            <div className="p-6 sm:p-8">
              <span className="stamp">post</span>
              <h2 className="mt-4 text-3xl">Leave a note</h2>
              <p className="mt-2 font-[family-name:var(--font-caveat)] text-xl text-ink/55">
                Name, email, and whatever’s on your mind.
              </p>
              <form key={user?.id || "guest"} noValidate onSubmit={onSubmit} className="mt-6 grid gap-4">
                {error && <FormNotice>{error}</FormNotice>}
                <Field label="Name" name="name" autoComplete="name" defaultValue={user?.name || ""} error={fieldErrors.name} onChange={() => clearField("name")} />
                <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={user?.email || ""} error={fieldErrors.email} onChange={() => clearField("email")} />
                <Field label="Message" name="message" as="textarea" rows={5} error={fieldErrors.message} onChange={() => clearField("message")} />
                <button className="btn-blob btn-plum btn-block mt-1">Send to the house</button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
