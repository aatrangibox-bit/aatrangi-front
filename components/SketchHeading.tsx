export function SketchHeading({
  kicker,
  title,
  sub
}: {
  kicker?: string;
  title: string;
  sub?: string;
}) {
  return (
    <header className="mb-7 max-w-2xl">
      {kicker && <p className="kicker">{kicker}</p>}
      <h2 className="font-hand text-3xl md:text-4xl">{title}</h2>
      <span className="wavy" aria-hidden="true" />
      {sub && <p className="mt-3 text-base leading-relaxed text-ink/65">{sub}</p>}
    </header>
  );
}

export function SketchSpine() {
  return null;
}
