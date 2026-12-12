"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { Field, FormNotice } from "@/components/FormField";
import { copy } from "@/lib/validate";
import { PageHeader } from "@/components/PageHeader";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="page-wrap pb-20" />}>
      <ResetInner />
    </Suspense>
  );
}

function ResetInner() {
  const search = useSearchParams();
  const token = (search.get("token") || "").trim();
  const [hint, setHint] = useState("");
  const [stale, setStale] = useState(token ? "" : "This letter is missing its seal.");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState("");

  useEffect(() => {
    if (!token) {
      setStale("This letter is missing its seal.");
      return;
    }
    let live = true;
    api
      .peekReset(token)
      .then((r) => {
        if (live) setHint(r.emailHint);
      })
      .catch((err) => {
        if (live) setStale(err instanceof Error ? err.message : "This letter has gone stale. Ask for another.");
      });
    return () => {
      live = false;
    };
  }, [token]);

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
    const password = String(fd.get("password") || "");
    const confirm = String(fd.get("confirm") || "");
    const next: Record<string, string> = {};
    if (!password) next.password = copy.blank("password");
    else if (password.length < 6) next.password = copy.password;
    if (!confirm) next.confirm = copy.blank("password again");
    else if (password && confirm !== password) next.confirm = copy.passwordMatch;
    setFieldErrors(next);
    if (Object.keys(next).length) {
      setError("A few lines still need love before we can cut a new key.");
      return;
    }
    try {
      const r = await api.resetPassword({ token, password });
      setDone(r.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    }
  }

  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">Cut a new key</p>
        <h1 className="mb-2 text-4xl sm:text-[2.75rem] lg:text-5xl">
          A fresh lock. Stay <span lang="hi">अंतरंगी</span>.
        </h1>
      </PageHeader>
      <section className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <span className="wavy" aria-hidden="true" />
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">
            This letter is only good once, and only for an hour. Choose six characters the house will remember.
          </p>
        </div>

        <div className="old-frame overflow-hidden">
          <span className="zz" aria-hidden="true" />
          {done ? (
            <div className="p-6 text-center sm:p-10">
              <span className="stamp">noted</span>
              <h2 className="mt-4 text-3xl">The lock has changed.</h2>
              <p className="mx-auto mt-3 max-w-sm font-[family-name:var(--font-caveat)] text-2xl text-plum">{done}</p>
              <Link href="/account" className="btn-blob btn-plum mt-6 inline-block">
                Enter the house
              </Link>
            </div>
          ) : stale ? (
            <div className="p-6 text-center sm:p-10">
              <span className="stamp">hold on</span>
              <h2 className="mt-4 text-3xl">This letter went stale.</h2>
              <p className="mx-auto mt-3 max-w-sm font-[family-name:var(--font-caveat)] text-2xl text-plum">{stale}</p>
              <Link href="/forgot-password" className="btn-blob btn-plum mt-6 inline-block">
                Ask for another
              </Link>
            </div>
          ) : (
            <div className="p-6 sm:p-8">
              <span className="stamp">new key</span>
              <h2 className="mt-4 text-3xl">Set a new password</h2>
              <p className="mt-2 font-[family-name:var(--font-caveat)] text-xl text-ink/55">
                {hint ? `For ${hint}.` : "Six characters at least. House rules."}
              </p>
              <form noValidate onSubmit={onSubmit} className="mt-6 grid gap-4">
                {error && <FormNotice>{error}</FormNotice>}
                <Field
                  label="New password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  error={fieldErrors.password}
                  onChange={() => clearField("password")}
                />
                <Field
                  label="Again, please"
                  name="confirm"
                  type="password"
                  autoComplete="new-password"
                  error={fieldErrors.confirm}
                  onChange={() => clearField("confirm")}
                />
                <button className="btn-blob btn-plum btn-block mt-1">Cut the key</button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
