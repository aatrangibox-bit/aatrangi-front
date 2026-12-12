"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function ProductGallery({
  name,
  images,
  badge
}: {
  name: string;
  images: string[];
  badge?: string | null;
}) {
  const shots = images.filter(Boolean);
  const [i, setI] = useState(0);
  const [peek, setPeek] = useState(false);
  const [ready, setReady] = useState(false);
  const current = shots[i] || shots[0];

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!peek) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setPeek(false);
      }
      if (shots.length < 2) return;
      if (e.key === "ArrowRight") setI((n) => (n + 1) % shots.length);
      if (e.key === "ArrowLeft") setI((n) => (n - 1 + shots.length) % shots.length);
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey, true);
    };
  }, [peek, shots.length]);

  if (!current) return null;

  const step = (dir: number) => setI((n) => (n + dir + shots.length) % shots.length);

  return (
    <div>
      <div className="find-shot">
        <span className="find-tape" aria-hidden="true" />
        {badge && <span className="stamp find-badge">{badge}</span>}
        <button
          type="button"
          className="find-shot-open"
          onClick={() => setPeek(true)}
          aria-label={`Look closer at ${name}`}
        >
          <img src={current} alt={name} />
        </button>
        <p className="find-caption">{name}</p>
        <p className="find-shot-hint">Tap the polaroid. Hold it closer.</p>
      </div>
      {shots.length > 1 && (
        <div className="find-thumbs" role="listbox" aria-label="More angles">
          {shots.map((src, n) => (
            <button
              key={`${src}-${n}`}
              type="button"
              role="option"
              aria-selected={n === i}
              className={`find-thumb ${n === i ? "is-on" : ""}`}
              onClick={() => setI(n)}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      )}

      {ready && peek
        ? createPortal(
            <div className="find-peek-layer">
              <button
                type="button"
                className="find-peek-scrim"
                aria-label="Put the polaroid back"
                onClick={() => setPeek(false)}
              />
              <div
                className="find-peek"
                role="dialog"
                aria-modal="true"
                aria-labelledby="find-peek-title"
              >
                <span className="find-tape" aria-hidden="true" />
                <span className="zz" aria-hidden="true" />
                <div className="find-peek-top">
                  <span className="stamp">closer look</span>
                  <button type="button" className="find-peek-x" onClick={() => setPeek(false)}>
                    Put it back
                  </button>
                </div>
                <img src={current} alt={name} />
                <p id="find-peek-title" className="find-caption">
                  {name}
                </p>
                {shots.length > 1 && (
                  <div className="find-peek-bar">
                    <button type="button" className="btn-blob btn-ghost" onClick={() => step(-1)}>
                      Earlier
                    </button>
                    <span className="find-peek-count">
                      {i + 1} of {shots.length}
                    </span>
                    <button type="button" className="btn-blob btn-ghost" onClick={() => step(1)}>
                      Later
                    </button>
                  </div>
                )}
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
