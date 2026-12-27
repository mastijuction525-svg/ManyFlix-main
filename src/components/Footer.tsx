import { Link } from "react-router-dom";
import { ArrowUpRight, Compass, ShieldCheck } from "lucide-react";
import { SEO_CATEGORY_PAGES } from "@/lib/seo";

const exploreLinks = [
  { label: "Home", to: "/browse" },
  { label: "Movies", to: "/movies" },
  { label: "TV Shows", to: "/tv-shows" },
  { label: "Anime", to: "/anime" },
  { label: "Discover", to: "/discover" },
  { label: "New & Popular", to: "/new-popular" },
  { label: "My List", to: "/my-list" },
  { label: "Search", to: "/search" },
];

const spotlightGenres = SEO_CATEGORY_PAGES.slice(0, 6);

export const Footer = () => {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-white/[0.07] bg-[#06070A] pb-bottom-nav lg:pb-0">
      {/* ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-cinema-red/10 blur-[120px]"
      />

      <div className="shell relative py-14 lg:py-20">
        {/* Brand statement */}
        <div className="flex flex-col gap-8 border-b border-white/[0.07] pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <Link to="/browse" className="inline-flex items-center" aria-label="ManyFlix home">
              <img
                src="/manyflix-logo.svg"
                alt="ManyFlix"
                className="h-7 w-auto object-contain"
                loading="lazy"
              />
            </Link>
            <p className="mt-5 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] text-white sm:text-3xl lg:text-4xl">
              YOUR CINEMA. <span className="text-gradient">YOUR WORLD.</span>
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/55">
              A cinematic way to discover movies, TV shows and anime. Explore trending titles,
              curated collections and build a watchlist that feels like yours.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/discover" className="btn-primary-cinema !h-11 !px-5 text-sm">
              <Compass className="h-4 w-4" />
              Explore Discover
            </Link>
            <Link to="/about" className="btn-glass-cinema !h-11 !px-5 text-sm">
              About ManyFlix
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Link columns */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.4fr_0.9fr]">
          <nav aria-label="Explore ManyFlix">
            <h3 className="eyebrow mb-5 !text-[10px] text-white/45">Explore</h3>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1 text-white/65 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Browse categories">
            <h3 className="eyebrow mb-5 !text-[10px] text-white/45">Popular collections</h3>
            <ul className="flex flex-wrap gap-2">
              {SEO_CATEGORY_PAGES.map((cat) => (
                <li key={cat.path}>
                  <Link to={cat.path} className="chip !h-9 !px-3.5 !text-xs">
                    {cat.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="eyebrow mb-5 !text-[10px] text-white/45">ManyFlix</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/about" className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-white">
                  About ManyFlix
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-white">
                  <ShieldCheck className="h-4 w-4 text-white/40" />
                  Disclaimer
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-white"
                >
                  Sitemap
                </a>
              </li>
              <li>
                <Link to="/ai-search" className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-white">
                  AI Search
                  <span className="rounded-full border border-[#54b9c5]/30 bg-[#54b9c5]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7ed0d9]">
                    Beta
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Category anchors for SEO (visible, compact) */}
        <nav aria-label="Quick categories" className="border-t border-white/[0.07] py-7">
          <h3 className="eyebrow mb-4 !text-[10px] text-white/45">Spotlight</h3>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
            {spotlightGenres.map((cat) => (
              <li key={cat.path}>
                <Link
                  to={cat.path}
                  className="text-white/50 transition-colors hover:text-cinema-red"
                >
                  {cat.h1}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/movies" className="text-white/50 transition-colors hover:text-cinema-red">
                All Movies
              </Link>
            </li>
            <li>
              <Link to="/tv-shows" className="text-white/50 transition-colors hover:text-cinema-red">
                All TV Shows
              </Link>
            </li>
          </ul>
        </nav>

        {/* Legal bar */}
        <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-7 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} ManyFlix. Your cinema, your world. ManyFlix does not host
            or upload any video files.
          </p>
          <div className="flex items-center gap-5">
            <Link to="/disclaimer" className="transition-colors hover:text-white">
              Disclaimer
            </Link>
            <Link to="/about" className="transition-colors hover:text-white">
              About
            </Link>
            <a href="/sitemap.xml" className="transition-colors hover:text-white">
              Sitemap
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
