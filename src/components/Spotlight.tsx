import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Info } from "lucide-react";
import { spotlight } from "../data/catalog";
import type { Film } from "../data/catalog";
import { thumbFor } from "../lib/format";
import { openDetail } from "../lib/hooks";

export default function Spotlight() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (paused) return;
    timer.current = setInterval(() => setIdx((i) => (i + 1) % spotlight.length), 7000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [paused]);

  const film = spotlight[idx] as Film;

  return (
    <section
      className="relative h-[68vh] min-h-[440px] w-full overflow-hidden sm:h-[74vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* backdrop stack */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={film.id}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 scale-110 bg-cover bg-center blur-2xl saturate-150"
            style={{ backgroundImage: "url(" + thumbFor(film.archiveId) + ")" }}
          />
          <img
            src={thumbFor(film.archiveId)}
            alt={film.title}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
        </motion.div>
      </AnimatePresence>

      {/* gradients + grain */}
      <div className="hero-fade absolute inset-0" />
      <div className="grain absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/40 to-transparent" />
      <div className="aurora-blob -left-24 top-1/4 h-72 w-96 bg-aur-violet/20" />
      <div className="aurora-blob bottom-10 right-1/3 h-56 w-72 bg-aur-cyan/10" />

      {/* content */}
      <div className="relative z-10 flex h-full max-w-[1280px] flex-col justify-end px-5 pb-10 sm:px-10 sm:pb-14 md:px-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={film.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <p className="eyebrow mb-3 flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-aur-cyan" />
              Featured tonight
            </p>
            <h1 className="font-display text-[2.6rem] font-extrabold leading-[0.98] tracking-tight text-ink sm:text-6xl md:text-7xl">
              {film.title}
            </h1>
            <p className="mt-3 font-display text-base italic text-muted sm:text-lg">
              "{film.tagline}"
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 font-mono2 text-[11px] uppercase tracking-[0.18em] text-muted">
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1">{film.year}</span>
              <span className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1">
                {film.runtimeMin} min
              </span>
              {film.genres.slice(0, 2).map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-aur-violet/30 bg-aur-violet/10 px-3 py-1 text-ink/90"
                >
                  {g}
                </span>
              ))}
            </div>
            <p className="line-clamp-2-x mt-4 hidden max-w-xl text-[15px] leading-relaxed text-muted sm:block">
              {film.synopsis}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <Link
                to={`/watch/${film.id}`}
                className="tap-scale group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-7 py-3.5 font-display text-sm font-bold text-bg shadow-[0_10px_40px_-10px_rgba(139,92,246,0.7)] transition-shadow hover:shadow-[0_14px_50px_-8px_rgba(34,211,238,0.6)]"
              >
                <Play size={17} fill="currentColor" />
                Watch now — full movie
              </Link>
              <button
                onClick={() => openDetail(film)}
                className="tap-scale glass inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 font-display text-sm font-bold text-ink transition-colors hover:bg-white/10"
              >
                <Info size={16} />
                More info
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* dots */}
        <div className="absolute bottom-10 right-5 z-20 hidden items-center gap-2 sm:right-10 sm:flex md:right-16">
          {spotlight.map((f, i) => (
            <button
              key={f.id}
              onClick={() => setIdx(i)}
              aria-label={"Show " + f.title}
              className={
                "h-1.5 rounded-full transition-all duration-500 " +
                (i === idx
                  ? "w-8 bg-gradient-to-r from-aur-violet to-aur-cyan"
                  : "w-1.5 bg-white/25 hover:bg-white/50")
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
