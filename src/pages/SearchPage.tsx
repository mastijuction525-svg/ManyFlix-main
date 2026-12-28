import { useMemo, useState } from "react";
import { Search as SearchIcon, Film } from "lucide-react";
import FilmCard from "../components/FilmCard";
import { FILMS } from "../data/catalog";

export default function SearchPage() {
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return FILMS.filter((f) =>
      [f.title, f.director, f.genres.join(" "), f.cast.join(" "), String(f.year), f.tagline]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [q]);

  return (
    <div className="mx-auto min-h-screen max-w-[1280px] px-5 pb-24 pt-24 sm:px-10 md:pb-16 md:pl-16">
      <p className="eyebrow mb-2">Find a title</p>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Search the <span className="aurora-text">archive</span>
      </h1>

      <div className="glass mt-7 flex items-center gap-3 rounded-2xl px-5 py-4">
        <SearchIcon size={19} className="shrink-0 text-muted" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try “Keaton”, “noir”, “Vincent Price”, “1927”…"
          className="w-full bg-transparent font-body text-[15px] text-ink outline-none placeholder:text-muted/70"
        />
        {q && (
          <span className="shrink-0 font-mono2 text-[10px] uppercase tracking-[0.18em] text-muted">
            {results.length} found
          </span>
        )}
      </div>

      {q.trim() === "" ? (
        <div className="mt-14 flex flex-col items-center gap-3 text-center">
          <Film size={34} className="text-muted/50" />
          <p className="text-sm text-muted">
            Start typing to search {FILMS.length} classic films by title, director, cast, year or
            genre.
          </p>
        </div>
      ) : results.length === 0 ? (
        <div className="mt-14 flex flex-col items-center gap-3 text-center">
          <p className="font-display text-2xl font-bold text-ink/70">Nothing in the vault for “{q}”</p>
          <p className="text-sm text-muted">Try a genre like “noir”, a star like “Cary Grant”, or a year.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((f) => (
            <FilmCard key={f.id} film={f} />
          ))}
        </div>
      )}
    </div>
  );
}
