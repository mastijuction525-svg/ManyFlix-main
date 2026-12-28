import { Link } from "react-router-dom";
import { Play, X } from "lucide-react";
import type { Film } from "../data/catalog";
import { thumbFor, formatTime } from "../lib/format";
import { clearProgress, useProgressMap } from "../lib/hooks";

export default function ContinueCard({ film }: { film: Film }) {
  const p = useProgressMap()[film.id];
  if (!p) return null;
  const pct = Math.min(100, (p.t / (p.d || film.runtimeMin * 60)) * 100);

  return (
    <div className="group relative w-[248px] shrink-0 sm:w-[268px]">
      <Link
        to={`/watch/${film.id}`}
        className="glow-card grain relative block aspect-video overflow-hidden"
      >
        <div
          className="absolute inset-0 scale-125 bg-cover bg-center opacity-90 blur-2xl"
          style={{ backgroundImage: `url(${thumbFor(film.archiveId)})` }}
        />
        <img
          src={thumbFor(film.archiveId)}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/25 to-transparent" />

        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="glass-strong flex h-11 w-11 items-center justify-center rounded-full">
            <Play size={16} fill="currentColor" className="text-ink" />
          </span>
        </div>

        {/* progress */}
        <div className="absolute inset-x-0 bottom-0 p-3">
          <p className="font-display text-[13.5px] font-bold text-ink">{film.title}</p>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 font-mono2 text-[10px] uppercase tracking-[0.14em] text-muted">
            {formatTime(p.t)} / {formatTime(p.d || film.runtimeMin * 60)}
          </p>
        </div>
      </Link>
      <button
        onClick={(e) => {
          e.preventDefault();
          clearProgress(film.id);
        }}
        aria-label={`Remove ${film.title} from continue watching`}
        className="glass-strong absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full text-muted opacity-0 transition-all hover:text-ink group-hover:opacity-100"
      >
        <X size={13} />
      </button>
    </div>
  );
}
