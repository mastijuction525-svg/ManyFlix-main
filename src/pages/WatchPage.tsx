import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Gauge,
  PictureInPicture2,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import { FILMS, filmById, videoUrl } from "../data/catalog";
import { thumbFor, formatTime, archivePageFor } from "../lib/format";
import { getProgress, saveProgress, useMyList, showToast } from "../lib/hooks";
import FilmCard from "../components/FilmCard";

const SPEEDS = [1, 1.25, 1.5, 2, 0.75, 0.5];

export default function WatchPage() {
  const { id = "" } = useParams();
  const film = filmById(id);
  const navigate = useNavigate();

  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSave = useRef(0);
  const lastTap = useRef<{ t: number; x: number }>({ t: 0, x: 0 });

  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showUI, setShowUI] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [error, setError] = useState(false);
  const [resumeAt, setResumeAt] = useState<number | null>(null);
  const [resumeChipVisible, setResumeChipVisible] = useState(false);

  const { has, toggle } = useMyList();

  /* ---------- initial resume detection ---------- */
  useEffect(() => {
    if (!film) return;
    const p = getProgress(film.id);
    if (p && p.t > 30 && p.t < (p.d || Infinity) * 0.96) {
      setResumeAt(p.t);
      setResumeChipVisible(true);
      const t = setTimeout(() => setResumeChipVisible(false), 8000);
      return () => clearTimeout(t);
    }
  }, [film]);

  /* ---------- progress save ---------- */
  const persist = useCallback(
    (t: number, d: number) => {
      if (!film) return;
      const now = Date.now();
      if (now - lastSave.current > 4500) {
        lastSave.current = now;
        saveProgress(film.id, t, d);
      }
    },
    [film]
  );

  useEffect(() => {
    if (!film) return;
    const onLeave = () => {
      const v = videoRef.current;
      if (v && v.currentTime > 5) saveProgress(film.id, v.currentTime, v.duration || 0);
    };
    window.addEventListener("pagehide", onLeave);
    document.addEventListener("visibilitychange", onLeave);
    return () => {
      window.removeEventListener("pagehide", onLeave);
      document.removeEventListener("visibilitychange", onLeave);
      onLeave();
    };
  }, [film]);

  /* ---------- controls auto-hide ---------- */
  const pokeUI = useCallback(() => {
    setShowUI(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      const v = videoRef.current;
      if (v && !v.paused) setShowUI(false);
    }, 3200);
  }, []);

  useEffect(() => {
    pokeUI();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [pokeUI]);

  /* ---------- fullscreen tracking ---------- */
  useEffect(() => {
    const h = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  /* ---------- actions ---------- */
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setError(true));
    else v.pause();
  }, []);

  const seekBy = useCallback((delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min((v.duration || 0) - 0.5, v.currentTime + delta));
    pokeUI();
  }, [pokeUI]);

  const seekTo = useCallback((t: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min((v.duration || 0) - 0.5, t));
    pokeUI();
  }, [pokeUI]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (wrapRef.current?.requestFullscreen) {
      wrapRef.current.requestFullscreen().catch(() => {});
    }
  }, []);

  const cycleSpeed = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = SPEEDS[(SPEEDS.indexOf(v.playbackRate) + 1) % SPEEDS.length];
    v.playbackRate = next;
    setSpeed(next);
    showToast(`Speed ${next}×`);
    pokeUI();
  }, [pokeUI]);

  const tryPiP = useCallback(async () => {
    const v = videoRef.current as (HTMLVideoElement & {
      requestPictureInPicture?: () => Promise<unknown>;
    }) | null;
    if (!v?.requestPictureInPicture) {
      showToast("Picture-in-picture not supported");
      return;
    }
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch {
      showToast("Picture-in-picture unavailable");
    }
  }, []);

  /* ---------- keyboard ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "arrowright":
          seekBy(10);
          break;
        case "arrowleft":
          seekBy(-10);
          break;
        case "arrowup":
          e.preventDefault();
          if (videoRef.current) {
            const nv = Math.min(1, videoRef.current.volume + 0.1);
            videoRef.current.volume = nv;
            videoRef.current.muted = false;
            setVolume(nv);
            setMuted(false);
          }
          break;
        case "arrowdown":
          e.preventDefault();
          if (videoRef.current) {
            const nv = Math.max(0, videoRef.current.volume - 0.1);
            videoRef.current.volume = nv;
            setVolume(nv);
          }
          break;
        case "f":
          toggleFullscreen();
          break;
        case "m":
          if (videoRef.current) {
            videoRef.current.muted = !videoRef.current.muted;
            setMuted(videoRef.current.muted);
          }
          break;
        case "j":
          seekBy(-10);
          break;
        case "l":
          seekBy(10);
          break;
      }
      pokeUI();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, seekBy, toggleFullscreen, pokeUI]);

  /* ---------- double tap (mobile) ---------- */
  const onTouchEnd = (e: React.TouchEvent) => {
    const now = Date.now();
    const x = e.changedTouches[0]?.clientX ?? 0;
    const w = window.innerWidth;
    const last = lastTap.current;
    lastTap.current = { t: now, x };
    if (now - last.t < 320) {
      if (x < w / 2) {
        seekBy(-10);
        showToast("−10s");
      } else {
        seekBy(10);
        showToast("+10s");
      }
    }
    pokeUI();
  };

  /* ---------- not found ---------- */
  if (!film) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl font-extrabold aurora-text">Film not found</p>
        <Link to="/" className="text-sm text-muted underline underline-offset-4">
          Back to home
        </Link>
      </div>
    );
  }

  const upNext = FILMS.filter(
    (f) => f.id !== film.id && f.genres.some((g) => film.genres.includes(g))
  ).slice(0, 8);

  const pct = duration > 0 ? (current / duration) * 100 : 0;
  const bufPct = duration > 0 ? (buffered / duration) * 100 : 0;

  return (
    <div className="pb-24 md:pb-16">
      {/* ============ PLAYER ============ */}
      <div
        ref={wrapRef}
        className="group relative h-[100dvh] w-full select-none overflow-hidden bg-black"
        onMouseMove={pokeUI}
        onTouchEnd={onTouchEnd}
      >
        <video
          ref={videoRef}
          src={videoUrl(film)}
          className="h-full w-full object-contain"
          playsInline
          preload="metadata"
          poster={thumbFor(film.archiveId)}
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || film.runtimeMin * 60);
            setWaiting(false);
          }}
          onTimeUpdate={(e) => {
            setCurrent(e.currentTarget.currentTime);
            persist(e.currentTarget.currentTime, e.currentTarget.duration || 0);
          }}
          onProgress={(e) => {
            const v = e.currentTarget;
            if (v.buffered.length > 0) setBuffered(v.buffered.end(v.buffered.length - 1));
          }}
          onPlay={() => {
            setPlaying(true);
            pokeUI();
          }}
          onPause={() => {
            setPlaying(false);
            setShowUI(true);
          }}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onEnded={() => {
            setPlaying(false);
            setShowUI(true);
          }}
          onError={() => {
            setError(true);
            setWaiting(false);
          }}
        />

        {/* center states */}
        {waiting && !error && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="h-12 w-12 animate-spin rounded-full border-2 border-white/15 border-t-aur-cyan" />
          </div>
        )}
        {!playing && !waiting && !error && (
          <button
            onClick={togglePlay}
            aria-label="Play"
            className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-aur-violet to-aur-cyan text-bg shadow-[0_0_60px_-10px_rgba(139,92,246,0.8)] transition-transform hover:scale-105"
          >
            <Play size={30} fill="currentColor" className="ml-1" />
          </button>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-bg/85 px-6 text-center backdrop-blur-sm">
            <AlertTriangle size={34} className="text-aur-gold" />
            <div>
              <p className="font-display text-xl font-bold text-ink">Stream hiccup</p>
              <p className="mt-1 max-w-sm text-sm text-muted">
                The archive server is taking a moment. Retry, or watch this film directly on the
                Internet Archive.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setError(false);
                  setWaiting(true);
                  const v = videoRef.current;
                  if (v) {
                    v.load();
                    v.play().catch(() => {});
                  }
                }}
                className="tap-scale rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-6 py-2.5 font-display text-sm font-bold text-bg"
              >
                Retry
              </button>
              <a
                href={archivePageFor(film.archiveId)}
                target="_blank"
                rel="noreferrer"
                className="tap-scale glass inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-display text-sm font-bold text-ink"
              >
                Archive <ExternalLink size={13} />
              </a>
            </div>
          </div>
        )}

        {/* resume chip */}
        {resumeChipVisible && resumeAt && !playing && (
          <div className="glass-strong absolute bottom-28 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-2xl px-5 py-3">
            <span className="text-[13px] text-muted">
              Resume from <b className="text-ink">{formatTime(resumeAt)}</b>?
            </span>
            <button
              onClick={() => {
                seekTo(resumeAt);
                videoRef.current?.play().catch(() => {});
              }}
              className="tap-scale rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-4 py-1.5 font-display text-[12.5px] font-bold text-bg"
            >
              Resume
            </button>
            <button
              onClick={() => setResumeChipVisible(false)}
              className="font-mono2 text-[10px] uppercase tracking-[0.16em] text-muted hover:text-ink"
            >
              Start over
            </button>
          </div>
        )}

        {/* top bar */}
        <div
          className={`absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/80 to-transparent px-4 pb-10 pt-4 transition-all duration-300 sm:px-6 ${
            showUI ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="glass-strong tap-scale flex h-10 w-10 items-center justify-center rounded-full text-ink"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-ink sm:text-lg">
                {film.title}
              </p>
              <p className="font-mono2 text-[10px] uppercase tracking-[0.18em] text-white/60">
                {film.year} · {film.director}
              </p>
            </div>
            <span className="ml-auto hidden rounded-full border border-aur-cyan/40 bg-aur-cyan/10 px-3 py-1 font-mono2 text-[9.5px] uppercase tracking-[0.2em] text-aur-cyan sm:block">
              Full movie · Public domain
            </span>
          </div>
        </div>

        {/* bottom controls */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-4 pt-12 transition-all duration-300 sm:px-6 sm:pb-5 ${
            showUI ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
          }`}
        >
          {/* seek bar */}
          <div className="relative">
            <div className="absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 overflow-hidden rounded-full bg-white/15">
              <div className="h-full bg-white/25" style={{ width: `${bufPct}%` }} />
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-aur-violet to-aur-cyan"
                style={{ width: `${pct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={current}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="seek relative z-10"
              style={{ ["--p" as string]: `${pct}%` }}
              aria-label="Seek"
            />
          </div>

          <div className="mt-1 flex items-center gap-1.5 sm:gap-3">
            <button onClick={togglePlay} aria-label={playing ? "Pause" : "Play"} className="tap-scale p-2 text-ink">
              {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
            <button onClick={() => seekBy(-10)} aria-label="Back 10 seconds" className="tap-scale p-2 text-ink">
              <RotateCcw size={19} />
            </button>
            <button onClick={() => seekBy(10)} aria-label="Forward 10 seconds" className="tap-scale p-2 text-ink">
              <RotateCw size={19} />
            </button>

            {/* volume */}
            <div className="group/vol flex items-center">
              <button
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  v.muted = !v.muted;
                  setMuted(v.muted);
                }}
                aria-label="Mute"
                className="tap-scale p-2 text-ink"
              >
                {muted || volume === 0 ? <VolumeX size={19} /> : <Volume2 size={19} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const nv = Number(e.target.value);
                  const v = videoRef.current;
                  if (v) {
                    v.volume = nv;
                    v.muted = nv === 0;
                  }
                  setVolume(nv);
                  setMuted(nv === 0);
                }}
                className="vol hidden w-0 opacity-0 transition-all duration-300 group-hover/vol:w-[90px] group-hover/vol:opacity-100 sm:block sm:w-[90px] sm:opacity-100"
                style={{ ["--p" as string]: `${(muted ? 0 : volume) * 100}%` }}
                aria-label="Volume"
              />
            </div>

            <span className="ml-1 font-mono2 text-[11px] tracking-wider text-white/85">
              {formatTime(current)} <span className="text-white/40">/ {formatTime(duration)}</span>
            </span>

            <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
              <button
                onClick={cycleSpeed}
                aria-label={`Playback speed, current ${speed}`}
                className="tap-scale flex items-center gap-1.5 rounded-full px-2.5 py-2 font-mono2 text-[11px] text-ink hover:bg-white/10"
              >
                <Gauge size={16} />
                <span className="hidden sm:inline">{speed}×</span>
              </button>
              <button onClick={tryPiP} aria-label="Picture in picture" className="tap-scale p-2 text-ink hover:bg-white/10">
                <PictureInPicture2 size={19} />
              </button>
              <button
                onClick={toggleFullscreen}
                aria-label="Fullscreen"
                className="tap-scale p-2 text-ink hover:bg-white/10"
              >
                {fullscreen ? <Minimize size={19} /> : <Maximize size={19} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ============ INFO + UP NEXT ============ */}
      <div className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-10 md:px-14">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="eyebrow mb-2">Now showing</p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {film.title} <span className="text-muted">({film.year})</span>
            </h1>
            <p className="mt-2 font-display text-base italic text-aur-cyan/90">“{film.tagline}”</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 font-mono2 text-[11px] uppercase tracking-[0.16em] text-muted">
              <span className="rounded-full border border-white/12 px-3 py-1">{film.runtimeMin} min</span>
              {film.genres.map((g) => (
                <span key={g} className="rounded-full border border-aur-violet/30 bg-aur-violet/10 px-3 py-1 text-ink/90">
                  {g}
                </span>
              ))}
            </div>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-ink/80">{film.synopsis}</p>
            <p className="mt-4 text-sm text-muted">
              Directed by <span className="text-ink">{film.director}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {film.cast.map((c) => (
                <span key={c} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-ink/85">
                  {c}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                onClick={() => toggle(film.id)}
                className={`tap-scale glass rounded-full px-5 py-2.5 font-display text-sm font-bold text-ink ${
                  has(film.id) ? "border-aur-cyan/50 text-aur-cyan" : ""
                }`}
              >
                {has(film.id) ? "✓ In My List" : "+ My List"}
              </button>
              <a
                href={archivePageFor(film.archiveId)}
                target="_blank"
                rel="noreferrer"
                className="tap-scale glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-display text-sm font-bold text-ink"
              >
                Source: Internet Archive <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="glass grain relative overflow-hidden rounded-xlg p-5">
            <div className="aurora-blob -right-10 -top-10 h-36 w-36 bg-aur-violet/20" />
            <p className="eyebrow relative mb-3">Cinema notes</p>
            <ul className="relative space-y-3 text-[13px] leading-relaxed text-muted">
              <li className="flex gap-2.5">
                <span className="text-aur-cyan">◦</span> This film is in the public domain, streamed
                uncut from the Internet Archive — no subscription, no interruption.
              </li>
              <li className="flex gap-2.5">
                <span className="text-aur-cyan">◦</span> Keyboard: <b className="text-ink/85">Space</b> play/pause,
                <b className="text-ink/85"> ← →</b> ±10s, <b className="text-ink/85">F</b> fullscreen,
                <b className="text-ink/85"> M</b> mute. Double-tap sides on mobile to skip.
              </li>
              <li className="flex gap-2.5">
                <span className="text-aur-cyan">◦</span> Your position is saved automatically —
                continue watching from any device signed into this browser.
              </li>
            </ul>
          </div>
        </div>

        <Rail2 films={upNext} />
      </div>
    </div>
  );
}

function Rail2({ films }: { films: ReturnType<typeof filmById>[] }) {
  if (!films.length) return null;
  return (
    <section className="mt-12">
      <p className="eyebrow mb-1">If you liked this</p>
      <h2 className="mb-4 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
        Up next in the vault
      </h2>
      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {films.map((f) => (
          <FilmCard key={f!.id} film={f!} />
        ))}
      </div>
    </section>
  );
}
