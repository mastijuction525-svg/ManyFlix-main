<div align="center">
  <img src="./public/manyflix-logo.svg" alt="ManyFlix" width="320" />
  <h1>ManyFlix — Aurora Cinema Edition</h1>
  <p>A free cinema of legendary public-domain films. Full movies, streamed from the Internet Archive.</p>
</div>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-149eca?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06b6d4?logo=tailwindcss&logoColor=white" />
</p>

<p align="center">
  <a href="https://manyflix-redesign.vercel.app/">Live deployment</a>
</p>

## What's new in this redesign

This is a complete ground-up rebuild of the interface and the playback experience:

- **Full-movie playback.** Every title streams in its entirety — no trailer-only dead ends. Films are served directly from the Internet Archive as public-domain features.
- **Aurora Cinema design system.** Midnight-indigo theme with aurora gradients (violet → cyan → magenta), Bricolage Grotesque display type, film-grain texture, glass surfaces, and a left rail navigation on desktop with a floating bottom bar on mobile.
- **Custom cinema player.** Seek bar with buffered indicator, ±10s skip (buttons, keyboard, and double-tap on mobile), volume, playback speed up to 2×, picture-in-picture, fullscreen, auto-hiding controls, and keyboard shortcuts (`space/k`, `←/→`, `↑/↓`, `f`, `m`, `j/l`).
- **Resume anywhere.** Watch position is saved locally and offered back on every device session (“Continue watching” rail with progress bars).
- **Self-contained catalog.** 21 verified public-domain classics with curated synopses, director and cast data — no API keys required.

## The library

Classics across genres: Night of the Living Dead, Metropolis, Nosferatu, The General, Charade, His Girl Friday, Plan 9 from Outer Space, House on Haunted Hill, Carnival of Souls, The Last Man on Earth, The Stranger, Detour, D.O.A., The Hitch-Hiker, Suddenly, Sherlock Jr., Steamboat Bill Jr., The Thief of Bagdad, The Cabinet of Dr. Caligari, Meet John Doe, and Angel and the Badman.

## Technology

React 18 · TypeScript · Vite · Tailwind CSS · React Router · Framer Motion · lucide-react

## Get started

```bash
git clone <your-repository-url>
cd manyflix
npm install
npm run dev
```

The app runs on the URL Vite prints (default `http://localhost:8080`). No environment variables are required.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build the production app |
| `npm run preview` | Preview the production build |

## Project layout

```text
public/              Logo, favicon, robots.txt
src/
  components/        Spotlight, rails, cards, player UI, modals
  data/catalog.ts    The verified public-domain film catalog
  lib/               Hooks (my list, progress, toasts) and formatters
  pages/             Home, Browse, Search, My List, Watch, About
```

## Legal & sources

Every film in this library is in the **public domain** — copyright expired or was never renewed. Streams are served by [archive.org](https://archive.org) and each title page links back to its source item. This project does not host any video content itself. This product is not endorsed by or affiliated with the Internet Archive.
