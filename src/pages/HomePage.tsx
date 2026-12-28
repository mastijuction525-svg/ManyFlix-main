import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Spotlight from "../components/Spotlight";
import Marquee from "../components/Marquee";
import Rail from "../components/Rail";
import FilmCard from "../components/FilmCard";
import ContinueCard from "../components/ContinueCard";
import GenreBento from "../components/GenreBento";
import { hallOfFame, filmsByGenre, FILMS } from "../data/catalog";
import { useContinueWatching } from "../lib/hooks";

export default function HomePage() {
  const continueWatching = useContinueWatching(FILMS);

  return (
    <div className="pb-24 md:pb-16">
      <Spotlight />
      <Marquee />

      <main className="mx-auto mt-8 max-w-[1280px]">
        {continueWatching.length > 0 && (
          <Rail eyebrow="Pick up where you left off" title="Continue watching">
            {continueWatching.map((f) => (
              <ContinueCard key={f.id} film={f} />
            ))}
          </Rail>
        )}

        <Rail
          eyebrow="The all-time greats"
          title="Hall of Fame"
          action={
            <Link
              to="/browse"
              className="hidden items-center gap-1.5 font-mono2 text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink sm:inline-flex"
            >
              All films <ArrowRight size={13} />
            </Link>
          }
        >
          {hallOfFame.map((f, i) => (
            <FilmCard key={f.id} film={f} rank={i + 1} />
          ))}
        </Rail>

        <Rail eyebrow="Lights out" title="Horror Nights">
          {filmsByGenre("Horror").map((f) => (
            <FilmCard key={f.id} film={f} />
          ))}
        </Rail>

        <Rail eyebrow="Mean streets" title="Noir City">
          {filmsByGenre("Noir").map((f) => (
            <FilmCard key={f.id} film={f} />
          ))}
        </Rail>

        <Rail eyebrow="Tinfoil futures" title="Sci-Fi Vault">
          {filmsByGenre("Sci-Fi").map((f) => (
            <FilmCard key={f.id} film={f} />
          ))}
        </Rail>

        <Rail eyebrow="Before talkies, pure genius" title="Silent Laughs">
          {filmsByGenre("Comedy")
            .filter((f) => f.genres.includes("Silent"))
            .map((f) => (
              <FilmCard key={f.id} film={f} />
            ))}
        </Rail>

        <Rail eyebrow="Tangled hearts" title="Golden Age Drama">
          {FILMS.filter((f) =>
            f.genres.some((g) => ["Drama", "Romance", "Mystery"].includes(g)) &&
            !f.genres.includes("Horror")
          ).map((f) => (
            <FilmCard key={f.id} film={f} />
          ))}
        </Rail>

        <Rail eyebrow="Swashbucklers" title="Adventure & Wonder">
          {FILMS.filter((f) =>
            f.genres.some((g) => ["Adventure", "Western", "Fantasy"].includes(g))
          ).map((f) => (
            <FilmCard key={f.id} film={f} />
          ))}
        </Rail>

        <GenreBento />

        {/* footer strip */}
        <footer className="mt-14 border-t border-white/[0.06] px-5 py-10 sm:px-10 md:px-14">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-display text-lg font-extrabold tracking-[0.14em] aurora-text">
                MANYFLIX
              </p>
              <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
                A free cinema of legendary films that have entered the public domain. Every movie
                here streams in full — no trailers masquerading as features — courtesy of the
                Internet Archive.
              </p>
            </div>
            <nav className="flex gap-6 font-mono2 text-[11px] uppercase tracking-[0.2em] text-muted">
              <Link to="/browse" className="transition-colors hover:text-ink">
                Browse
              </Link>
              <Link to="/about" className="transition-colors hover:text-ink">
                About
              </Link>
              <a
                href="https://archive.org/details/feature_films"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink"
              >
                Archive
              </a>
            </nav>
          </div>
        </footer>
      </main>
    </div>
  );
}
