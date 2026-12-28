import { Link } from "react-router-dom";
import { Film, Globe, Palette, ShieldCheck } from "lucide-react";
import { FILMS } from "../data/catalog";

export default function AboutPage() {
  return (
    <div className="mx-auto min-h-screen max-w-[820px] px-5 pb-24 pt-24 sm:px-10 md:pl-16">
      <p className="eyebrow mb-2">The mission</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        Cinema that belongs <span className="aurora-text">to everyone</span>
      </h1>
      <p className="mt-5 text-[15.5px] leading-relaxed text-ink/80">
        ManyFlix is a free cinema of {FILMS.length} legendary films that have entered the public
        domain — the movies that built horror, noir, science fiction and comedy, streaming in
        their entirety, for everyone, forever.
      </p>

      <div className="mt-10 space-y-4">
        {[
          {
            icon: Film,
            title: "Full movies, not trailers",
            body: "Every title in this library plays from first frame to last credits roll. No trailer bait, no locked content — the entire feature streams directly in your browser from the Internet Archive's servers.",
          },
          {
            icon: Globe,
            title: "Powered by the Internet Archive",
            body: "The films are preserved and served by archive.org, a non-profit library of millions of free books, movies and software. Each title page links back to its source item, where you can also download the film.",
          },
          {
            icon: ShieldCheck,
            title: "Completely legal, completely free",
            body: "Every film here is in the public domain — either its copyright expired or it was never properly renewed. That means you can watch, share and even remix these classics without restriction. Modern Hollywood titles are not, and can never be, part of this library.",
          },
          {
            icon: Palette,
            title: "Aurora Cinema design",
            body: "The interface is built from scratch: an aurora-lit midnight theme, editorial typography, film-grain texture and a custom cinema player with speed control, picture-in-picture, resume-anywhere and keyboard shortcuts.",
          },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="glass grain relative overflow-hidden rounded-xlg p-6">
            <div className="aurora-blob -right-12 -top-12 h-32 w-32 bg-aur-violet/15" />
            <div className="relative flex gap-4">
              <span className="glass-strong flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-aur-cyan">
                <Icon size={19} />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{body}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link
          to="/browse"
          className="tap-scale rounded-full bg-gradient-to-r from-aur-violet to-aur-cyan px-6 py-3 font-display text-sm font-bold text-bg"
        >
          Explore the library
        </Link>
        <a
          href="https://archive.org/details/feature_films"
          target="_blank"
          rel="noreferrer"
          className="tap-scale glass rounded-full px-6 py-3 font-display text-sm font-bold text-ink"
        >
          More on archive.org
        </a>
      </div>

      <p className="mt-14 border-t border-white/[0.06] pt-6 font-mono2 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-muted/70">
        Built with React, Vite, Tailwind & Framer Motion · Films streamed from archive.org ·
        Metadata from the public record
      </p>
    </div>
  );
}
