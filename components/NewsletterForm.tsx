"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";
import { FieldHint, FormNotice } from "@/components/FormField";
import { emailError } from "@/lib/validate";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setOk("");
    const msg = emailError(email);
    if (msg) {
      setError(msg);
      return;
    }
    try {
      const r = await api.newsletter(email);
      setEmail("");
      setError("");
      setOk(r.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join the club.");
    }
  }

  return (
    <div className="mx-auto grid max-w-xl gap-3">
      <form noValidate onSubmit={onSubmit} className="flex flex-wrap justify-center gap-2">
        <div className="grid min-w-[240px] flex-1 gap-1 text-left">
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
              setOk("");
            }}
            placeholder="Enter your email"
            aria-invalid={Boolean(error)}
            className={`ink-select px-4 py-3 ${error ? "is-invalid" : ""}`}
          />
          <FieldHint>{error}</FieldHint>
        </div>
        <button className="btn-blob btn-plum h-[50px]">Join the club</button>
      </form>
      {ok && <FormNotice kind="ok">{ok}</FormNotice>}
    </div>
  );
}
