import { FILMS } from "../data/catalog";

export default function Marquee() {
  const items = FILMS.map((f) => `${f.title.toUpperCase()} (${f.year})`);
  const row = [...items, ...items];

  return (
    <div className="relative z-10 -mt-px overflow-hidden border-y border-white/[0.06] bg-bg2/70 py-2.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-bg to-transparent" />
      <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap">
        {row.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-8 font-mono2 text-[11px] tracking-[0.28em] text-muted"
          >
            <span className="text-aur-violet">✦</span>
            <span className="transition-colors hover:text-ink">{t}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
