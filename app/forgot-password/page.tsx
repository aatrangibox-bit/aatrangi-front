"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Field, FormNotice } from "@/components/FormField";
import { copy, emailError } from "@/lib/validate";
import { PageHeader } from "@/components/PageHeader";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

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
    const email = String(new FormData(e.currentTarget).get("email") || "");
    const mailErr = emailError(email);
    setFieldErrors(mailErr ? { email: mailErr } : {});
    if (mailErr) {
      setError("We still need a proper inbox before we can post a letter.");
      return;
    }
    try {
      const r = await api.forgotPassword(email);
      setNote(r.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    }
  }

  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">Lost the key</p>
        <h1 className="mb-2 text-4xl sm:text-[2.75rem] lg:text-5xl">
          We’ll post a letter. Stay <span lang="hi">अंतरंगी</span>.
        </h1>
      </PageHeader>
      <section className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <span className="wavy" aria-hidden="true" />
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">
            Tell us the inbox on the door. If the house knows it, a one-hour letter arrives with a new-key link.
          </p>
          <ul className="mt-8 grid max-w-md gap-3">
            {[
              ["The letter", "A link, not a new password in the mail."],
              ["One hour", "After that the seal goes stale. Ask again."],
              ["Quiet house", "We never say whether that inbox lives here."]
            ].map(([title, blurb]) => (
              <li key={title} className="old-frame flex gap-3 px-4 py-3">
                <span className="font-[family-name:var(--font-caveat)] text-2xl text-coral">✦</span>
                <div>
                  <strong className="font-hand text-xl text-plum">{title}</strong>
                  <p className="text-sm text-ink/60">{blurb}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="old-frame overflow-hidden">
          <span className="zz" aria-hidden="true" />
          {note ? (
            <div className="p-6 text-center sm:p-10">
              <span className="stamp">noted</span>
              <h2 className="mt-4 text-3xl">The postman has left.</h2>
              <p className="mx-auto mt-3 max-w-sm font-[family-name:var(--font-caveat)] text-2xl text-plum">{note}</p>
              <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-ink/60">
                Open the letter, then cut a new key. Check the spam shelf if the inbox is shy.
              </p>
              <Link href="/account" className="btn-blob btn-plum mt-6 inline-block">
                Back to the door
              </Link>
            </div>
          ) : (
            <div className="p-6 sm:p-8">
              <span className="stamp">post</span>
              <h2 className="mt-4 text-3xl">Ask for a letter</h2>
              <p className="mt-2 font-[family-name:var(--font-caveat)] text-xl text-ink/55">
                The same inbox you use to come in.
              </p>
              <form noValidate onSubmit={onSubmit} className="mt-6 grid gap-4">
                {error && <FormNotice>{error}</FormNotice>}
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  error={fieldErrors.email}
                  onChange={() => clearField("email")}
                />
                <button className="btn-blob btn-plum btn-block mt-1">Send the letter</button>
              </form>
              <p className="mt-6 text-sm text-ink/55">
                Remembered after all?{" "}
                <Link href="/account" className="underline decoration-mustard underline-offset-4">
                  Enter the house
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
