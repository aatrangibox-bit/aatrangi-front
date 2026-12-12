"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/session";
import { Field, FormNotice } from "@/components/FormField";
import { copy, emailError, requiredError } from "@/lib/validate";
import { PageHeader } from "@/components/PageHeader";
import { HouseCorner } from "@/components/HouseCorner";

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="page-wrap pb-20" />}>
      <AccountInner />
    </Suspense>
  );
}

function AccountInner() {
  const { user, login, register, logout, applyUser } = useSession();
  const [mode, setMode] = useState<"login" | "register">("login");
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
    const next: Record<string, string> = {};
    if (mode === "register") {
      const nameErr = requiredError(String(fd.get("name") || ""), "name");
      if (nameErr) next.name = nameErr;
    }
    const mailErr = emailError(String(fd.get("email") || ""));
    if (mailErr) next.email = mailErr;
    const password = String(fd.get("password") || "");
    if (!password) next.password = copy.blank("password");
    else if (password.length < 6) next.password = copy.password;
    setFieldErrors(next);
    if (Object.keys(next).length) {
      setError(mode === "register" ? "A few lines still need love before we can welcome you." : "A few lines still need love before we can let you in.");
      return;
    }
    try {
      if (mode === "register") {
        await register(String(fd.get("name")), String(fd.get("email")), password);
      } else {
        await login(String(fd.get("email")), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.generic);
    }
  }

  if (user) {
    return <HouseCorner user={user} logout={logout} applyUser={applyUser} />;
  }

  return (
    <div className="page-wrap pb-20">
      <PageHeader>
        <p className="kicker">Your corner of Aatrangi</p>
        <h1 className="mb-2 text-4xl sm:text-[2.75rem] lg:text-5xl">
          Come in. Stay <span lang="hi">अंतरंगी</span>.
        </h1>
      </PageHeader>
      <section className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <span className="wavy" aria-hidden="true" />
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">
            Sign in for a hallway of rooms — nameplate, doors, packing slips, a house key. Register if you’re new.
          </p>
          <ul className="mt-8 grid max-w-md gap-3">
            {[
              ["Nameplate", "Edit the name the house calls you."],
              ["Doors", "Pin up to five addresses for checkout."],
              ["Packing slips", "Orders, tracking, send one back while it’s still placed."]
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
          <div className="p-6 sm:p-8">
            <span className="stamp">{mode === "login" ? "welcome back" : "join the house"}</span>
            <h2 className="mt-4 text-3xl">{mode === "login" ? "Sign in" : "Create an account"}</h2>
            <p className="mt-2 font-[family-name:var(--font-caveat)] text-xl text-ink/55">
              {mode === "login" ? "We’ve kept your seat warm." : "A name, an email, a little password."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`btn-blob ${mode === "login" ? "btn-plum" : "btn-ghost"}`}
                onClick={() => { setMode("login"); setError(""); setFieldErrors({}); }}
              >
                Sign in
              </button>
              <button
                type="button"
                className={`btn-blob ${mode === "register" ? "btn-plum" : "btn-ghost"}`}
                onClick={() => { setMode("register"); setError(""); setFieldErrors({}); }}
              >
                Register
              </button>
            </div>

            <form key={mode} noValidate onSubmit={onSubmit} className="mt-6 grid gap-4">
              {error && <FormNotice>{error}</FormNotice>}
              {mode === "register" && (
                <Field label="Name" name="name" autoComplete="name" error={fieldErrors.name} onChange={() => clearField("name")} />
              )}
              <Field label="Email" name="email" type="email" autoComplete="email" error={fieldErrors.email} onChange={() => clearField("email")} />
              <Field
                label="Password"
                name="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                error={fieldErrors.password}
                onChange={() => clearField("password")}
              />
              {mode === "login" && (
                <p className="-mt-1 text-sm">
                  <Link href="/forgot-password" className="font-[family-name:var(--font-caveat)] text-lg text-plum underline decoration-mustard underline-offset-4">
                    Lost the key?
                  </Link>
                </p>
              )}
              <button className="btn-blob btn-plum btn-block mt-1">
                {mode === "register" ? "Join Aatrangi" : "Enter the house"}
              </button>
            </form>

            <div className="mt-6 border border-dashed border-plum/25 bg-mustard/25 px-4 py-3">
              <p className="font-[family-name:var(--font-caveat)] text-lg text-plum">Try the demo guest</p>
              <p className="text-sm text-ink/70">hello@aatrangi.test</p>
              <p className="text-sm text-ink/70">aatrangi123</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
