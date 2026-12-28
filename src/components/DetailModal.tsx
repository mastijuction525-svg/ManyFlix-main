import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { X, Play, Plus, Check, Share2, ExternalLink } from "lucide-react";
import { useDetailFilm, closeDetail, useMyList, showToast } from "../lib/hooks";
import { thumbFor, formatRuntime, archivePageFor } from "../lib/format";

export default function DetailModal() {
  const film = useDetailFilm();
  const { has, toggle } = useMyList();

  return (
    <AnimatePresence>
      {film && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-bg/80 p-0 backdrop-blur-md sm:items-center sm:p-6"
          onClick={closeDetail}
        >
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong relative w-full max-w-3xl overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            {/* backdrop */}
            <div className="relative h-48 overflow-hidden sm:h-60">
              <div
                className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl saturate-150"
                style={{ backgroundImage: `url(${thumbFor(film.archiveId)})` }}
              />
              <img
                src={thumbFor(film.archiveId)}
                alt={film.title}
                className="absolute inset-0 h-full w-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b16] via-transparent to-transparent" />
              <div className="grain absolute inset-0" />

              <button
                onClick={closeDetail}
                aria-label="Close"
                className="glass-strong tap-scale absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-ink"
              >
                <X size={17} />
              </button>

              <div className="absolute bottom-4 left-5 right-5 sm:left-7">
                <p className="eyebrow mb-1.5">{film.genres.join(" · ")}</p>
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  {film.title}
                </h3>
              </div>
            </div>

            {/* body */}
            <div className="relative max-h-[52vh] overflow-y-auto px-5 pb-5 pt-5 sm:max-h-none sm:px-7 sm:pb-7">
              <div className="flex flex-wrap items-center gap-2 font-mono2 text-[11px] uppercase tracking-[0.16em] text-muted">
                <span className="rounded-full border border-white/12 px-3 py-1">{film.year}</span>
                <span className="rounded-full border border-white/12 px-3 py-1">
                  {formatRuntime(film.runtimeMin)}
                </span>
                <span className="rounded-full border border-aur-violet/30 bg-aur-violet/10 px-3 py-1 text-ink/90">
                  Public domain
                </span>
              </div>

              <p className="mt-4 font-display text-base italic text-aur-cyan/90">“{film.tagline}”</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink/80">{film.synopsis}</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="eyebrow mb-2">Directed by</p>
                  <p className="text-sm text-ink/90">{film.director}</p>
                </div>
                <div>
                  <p className="eyebrow mb-2">Starring</p>
                  <div className="flex flex-wrap gap-1.5">
                    {film.cast.map((c) => (
                      <span
                        key={c}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-ink/85"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/watch/${film.id}`}
                  onClick={closeDetail}
                  className="tap-scale inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-6 py-3 font-display text-sm font-bold text-bg"
                >
                  <Play size={15} fill="currentColor" />
                  Play full movie
                </Link>
                <button
                  onClick={() => toggle(film.id)}
                  className={`tap-scale glass inline-flex items-center gap-2 rounded-full px-5 py-3 font-display text-sm font-bold text-ink ${
                    has(film.id) ? "border-aur-cyan/50 text-aur-cyan" : ""
                  }`}
                >
                  {has(film.id) ? <Check size={15} /> : <Plus size={15} />}
                  {has(film.id) ? "In My List" : "My List"}
                </button>
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/watch/${film.id}`;
                    navigator.clipboard?.writeText(url).then(
                      () => showToast("Link copied to clipboard"),
                      () => showToast(url)
                    );
                  }}
                  aria-label="Share"
                  className="tap-scale glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-ink"
                >
                  <Share2 size={15} />
                </button>
                <a
                  href={archivePageFor(film.archiveId)}
                  target="_blank"
                  rel="noreferrer"
                  className="tap-scale ml-auto hidden items-center gap-1.5 font-mono2 text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink sm:inline-flex"
                >
                  Internet Archive
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
