"use client";

import { useEffect } from "react";

export type HouseAskProps = {
  title: string;
  note: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
};

export function HouseAsk({
  title,
  note,
  confirmLabel = "Take it off",
  cancelLabel = "Keep it",
  busy = false,
  onConfirm,
  onCancel
}: HouseAskProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || busy) return;
      e.stopImmediatePropagation();
      onCancel();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [busy, onCancel]);

  return (
    <div className="house-ask-layer">
      <button type="button" className="house-ask-scrim" aria-label={cancelLabel} disabled={busy} onClick={onCancel} />
      <div className="house-ask" role="alertdialog" aria-modal="true" aria-labelledby="house-ask-title" aria-describedby="house-ask-note">
        <span className="zz zz-coral" aria-hidden="true" />
        <span className="stamp">hold on</span>
        <h3 id="house-ask-title">{title}</h3>
        <p id="house-ask-note">{note}</p>
        <div className="house-ask-acts">
          <button type="button" className="btn-blob btn-coral" disabled={busy} onClick={() => void onConfirm()}>
            {busy ? "One moment…" : confirmLabel}
          </button>
          <button type="button" className="btn-blob btn-ghost" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
