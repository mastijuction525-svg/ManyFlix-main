# ManyFlix

A Netflix-style streaming experience, rebuilt from scratch.

![ManyFlix](public/manyflix-logo.svg)

## What's inside

- **Netflix-style UI** — dark cinematic theme (#141414), red accents, top navbar,
  rotating hero billboard, hover-preview rows, Top 10 charts with giant rank
  numbers, detail modals with autoplay trailers, My List, search and browse.
- **TMDB-powered catalog** — trending, popular, Top 10 in India, genre rows,
  Indian cinema, anime and K-drama rows, plus search across movies & TV.
  The TMDB v3 API key ships as a default in `src/lib/tmdb.ts`
  (override with `VITE_TMDB_API_KEY` if you rotate keys).
- **Free full-length movies** — a curated library of public-domain classics
  (Night of the Living Dead, Metropolis, Nosferatu, The General…) that play
  in full from the Internet Archive, with a custom player: resume anywhere,
  speed control, PiP, keyboard shortcuts, double-tap seek on mobile.
- **Trailer playback for modern titles** — every TMDB title opens a Netflix-style
  modal with the official trailer, cast, runtime and "More Like This".

## Run locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Deploy

The app is a static Vite build. Any static host works (Vercel, Netlify,
GitHub Pages). `vercel.json` is included for Vercel.

## Credits

- Metadata, posters and trailers: [TMDB](https://www.themoviedb.org/) —
  This product uses the TMDB API but is not endorsed or certified by TMDB.
- Full movies: [Internet Archive](https://archive.org/) (public domain).

## Note on content

Full-length movies are limited to the public domain. Modern titles are
represented by official trailers and metadata only — nothing here is pirated.
