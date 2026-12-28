import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { filmsByGenre } from "../data/catalog";

const TILES: { genre: string; from: string; to: string; blurb: string }[] = [
  { genre: "Horror", from: "from-violet-600/30", to: "to-fuchsia-500/10", blurb: "Ghosts, ghouls & Vincent Price" },
  { genre: "Noir", from: "from-slate-500/25", to: "to-cyan-500/10", blurb: "Femme fatales & fatal flaws" },
  { genre: "Sci-Fi", from: "from-cyan-500/25", to: "to-violet-500/10", blurb: "Cities of tomorrow, 1927" },
  { genre: "Comedy", from: "from-pink-500/25", to: "to-amber-400/10", blurb: "Keaton, Chaplin & screwball" },
  { genre: "Silent", from: "from-indigo-500/25", to: "to-pink-500/10", blurb: "Cinema before it spoke" },
  { genre: "Adventure", from: "from-amber-500/25", to: "to-violet-500/10", blurb: "Flying carpets & gunfights" },
];

export default function GenreBento() {
  return (
    <section className="mt-12 px-5 sm:px-10 md:px-14">
      <p className="eyebrow mb-1">Enter the vault</p>
      <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
        Browse by mood
      </h2>

      <div className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-3">
        {TILES.map((t) => (
          <Link
            key={t.genre}
            to={`/browse?genre=${encodeURIComponent(t.genre)}`}
            className={`glow-card grain group relative aspect-[16/9] overflow-hidden bg-gradient-to-br ${t.from} ${t.to} p-5`}
          >
            <div className="aurora-blob -bottom-10 -right-10 h-32 w-32 bg-white/10" />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="font-display text-2xl font-extrabold tracking-tight text-ink">
                  {t.genre}
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                />
              </div>
              <div>
                <p className="text-[12.5px] text-ink/70">{t.blurb}</p>
                <p className="mt-1 font-mono2 text-[10px] uppercase tracking-[0.22em] text-muted">
                  {filmsByGenre(t.genre).length} films
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
