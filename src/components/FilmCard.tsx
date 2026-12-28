import { memo } from "react";
import { Play, Plus, Check } from "lucide-react";
import type { Film } from "../data/catalog";
import { thumbFor, formatRuntime } from "../lib/format";
import { openDetail, useMyList } from "../lib/hooks";

type Props = {
  film: Film;
  /** optional big rank numeral for Hall of Fame rail */
  rank?: number;
};

function FilmCardBase({ film, rank }: Props) {
  const { has, toggle } = useMyList();

  return (
    <div
      className={`group relative shrink-0 ${rank ? "w-[210px] sm:w-[236px]" : "w-[210px] sm:w-[232px]"}`}
    >
      <div className="relative">
        {rank !== undefined && (
          <span
            className="pointer-events-none absolute -left-2 bottom-2 z-20 select-none font-display text-[76px] font-extrabold leading-none text-transparent"
            style={{
              WebkitTextStroke: "1.5px rgba(255,255,255,0.32)",
            }}
          >
            {rank}
          </span>
        )}
        <button
          onClick={() => openDetail(film)}
          className="glow-card grain relative block aspect-video w-full overflow-hidden text-left"
          aria-label={`Open ${film.title}`}
        >
          {/* blurred backdrop */}
          <div
            className="absolute inset-0 scale-125 bg-cover bg-center opacity-90 blur-2xl"
            style={{ backgroundImage: `url(${thumbFor(film.archiveId)})` }}
          />
          <img
            src={thumbFor(film.archiveId)}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 ease-cinema group-hover:scale-[1.07]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/20 to-transparent" />

          {/* hover play */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="glass-strong flex h-12 w-12 items-center justify-center rounded-full">
              <Play size={18} fill="currentColor" className="text-ink" />
            </span>
          </div>

          {/* bottom meta */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-3">
            <p className="font-display text-[13.5px] font-bold leading-tight text-ink">
              {film.title}
            </p>
            <p className="mt-0.5 font-mono2 text-[10px] uppercase tracking-[0.16em] text-muted">
              {film.year} · {formatRuntime(film.runtimeMin)} · {film.genres[0]}
            </p>
          </div>
        </button>

        {/* add to list */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggle(film.id);
          }}
          aria-label={has(film.id) ? `Remove ${film.title} from My List` : `Add ${film.title} to My List`}
          className={`glass-strong absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${
            has(film.id)
              ? "border-aur-cyan/50 text-aur-cyan"
              : "text-muted opacity-0 hover:text-ink group-hover:opacity-100"
          }`}
        >
          {has(film.id) ? <Check size={15} /> : <Plus size={15} />}
        </button>
      </div>
    </div>
  );
}

export default memo(FilmCardBase);
