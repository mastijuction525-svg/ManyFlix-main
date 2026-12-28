import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import FilmCard from "../components/FilmCard";
import { FILMS, GENRE_ORDER } from "../data/catalog";

type Sort = "curated" | "newest" | "oldest" | "az" | "runtime";

const SORTS: { id: Sort; label: string }[] = [
  { id: "curated", label: "Curated" },
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "az", label: "A–Z" },
  { id: "runtime", label: "Longest" },
];

export default function BrowsePage() {
  const [params, setParams] = useSearchParams();
  const genre = params.get("genre") ?? "All";
  const [sort, setSort] = useState<Sort>("curated");

  const results = useMemo(() => {
    let list = genre === "All" ? [...FILMS] : FILMS.filter((f) => f.genres.includes(genre));
    switch (sort) {
      case "newest":
        list.sort((a, b) => b.year - a.year);
        break;
      case "oldest":
        list.sort((a, b) => a.year - b.year);
        break;
      case "az":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "runtime":
        list.sort((a, b) => b.runtimeMin - a.runtimeMin);
        break;
      default:
        list.sort((a, b) => (a.fameRank ?? 99) - (b.fameRank ?? 99));
    }
    return list;
  }, [genre, sort]);

  return (
    <div className="mx-auto min-h-screen max-w-[1280px] px-5 pb-24 pt-24 sm:px-10 md:pb-16 md:pl-16">
      <p className="eyebrow mb-2">The complete library</p>
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Browse the <span className="aurora-text">vault</span>
      </h1>

      {/* filters */}
      <div className="sticky top-0 z-30 -mx-5 mt-6 bg-bg/85 px-5 py-4 backdrop-blur-xl sm:-mx-10 sm:px-10">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {["All", ...GENRE_ORDER].map((g) => (
            <button
              key={g}
              onClick={() => {
                if (g === "All") params.delete("genre");
                else params.set("genre", g);
                setParams(params, { replace: true });
              }}
              className={`tap-scale shrink-0 rounded-full border px-4 py-1.5 font-mono2 text-[11px] uppercase tracking-[0.16em] transition-all duration-300 ${
                g === genre
                  ? "border-aur-violet/60 bg-gradient-to-r from-aur-violet/25 to-aur-cyan/15 text-ink"
                  : "border-white/10 bg-white/[0.03] text-muted hover:border-white/25 hover:text-ink"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <SlidersHorizontal size={13} className="text-muted" />
          {SORTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSort(s.id)}
              className={`font-mono2 text-[10.5px] uppercase tracking-[0.16em] transition-colors ${
                sort === s.id ? "text-aur-cyan" : "text-muted hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
          <span className="ml-auto font-mono2 text-[10.5px] uppercase tracking-[0.16em] text-muted">
            {results.length} {results.length === 1 ? "film" : "films"}
          </span>
        </div>
      </div>

      {/* grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 xs:grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {results.map((f) => (
          <FilmCard key={f.id} film={f} />
        ))}
      </div>
    </div>
  );
}
