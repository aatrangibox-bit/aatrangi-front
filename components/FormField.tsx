"use client";

import type { ChangeEvent, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function FormNotice({
  kind = "error",
  children
}: {
  kind?: "error" | "ok";
  children: React.ReactNode;
}) {
  return (
    <div className={`form-note ${kind === "ok" ? "form-note-ok" : "form-note-error"}`} role={kind === "error" ? "alert" : "status"}>
      <span className={`zz zz-sm ${kind === "ok" ? "" : "zz-coral"}`} aria-hidden="true" />
      <span className="stamp">{kind === "ok" ? "noted" : "hold on"}</span>
      <p className="form-note-text">{children}</p>
    </div>
  );
}

export function FieldHint({ children }: { children: React.ReactNode }) {
  if (!children) return null;
  return (
    <span className="field-hint" role="alert">
      <span aria-hidden="true">✦</span>
      {children}
    </span>
  );
}

type ControlChange = ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;

type FieldProps = {
  label: string;
  name: string;
  error?: string;
  as?: "input" | "textarea" | "select";
  children?: React.ReactNode;
  onChange?: (e: ControlChange) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement> & SelectHTMLAttributes<HTMLSelectElement>, "onChange">;

export function Field({ label, name, error, as = "input", children, className = "", onChange, ...rest }: FieldProps) {
  const invalid = Boolean(error);
  const cls = `ink-select p-3 font-story text-base text-ink ${invalid ? "is-invalid" : ""} ${className}`;
  return (
    <label className="font-hand grid gap-1 text-lg text-plum">
      {label}
      {as === "textarea" ? (
        <textarea name={name} className={`${cls} min-h-[8rem]`} aria-invalid={invalid} onChange={onChange as TextareaHTMLAttributes<HTMLTextAreaElement>["onChange"]} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : as === "select" ? (
        <select name={name} className={cls} aria-invalid={invalid} onChange={onChange as SelectHTMLAttributes<HTMLSelectElement>["onChange"]} {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}>
          {children}
        </select>
      ) : (
        <input name={name} className={cls} aria-invalid={invalid} onChange={onChange as InputHTMLAttributes<HTMLInputElement>["onChange"]} {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      <FieldHint>{error}</FieldHint>
    </label>
  );
}
