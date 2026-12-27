# ManyFlix — Build Instructions (Hinglish / हिंग्लिश)

**Branch:** `redesign/cinematic-ui`  
**Project:** ManyFlix (`~/ManyFlix/ManyFlix-main`)  
**Node:** v24.24.0, **npm:** bundled  
**Platform:** Android / Termux (`aarch64`)

---

## 1. Pehle se check kar lo (Prerequisites)

Project root mein `node_modules` install hona chahiye (pehle se install ho chuke hain — 638 packages).

```
cd ~/ManyFlix/ManyFlix-main
ls node_modules >/dev/null && echo "node_modules present" || echo "RUN: npm install"
```

Agar `node_modules` nahi hai toh:

```
npm install --no-audit --no-fund
```

> Note: 8 install scripts blocked thi npm allowScripts se (incl. `@swc/core`, `esbuild` postinstalls). Ye sirf Android/Termux par `@swc/core` native binding missing hone ki wajah se `vite build` default config ko effect karta hai (dekho neeche point 4).

---

## 2. Environment variables (.env)

Root mein `.env` file ho chahiye agar TMDB data aur sitemap generation chahiye ho. `.env.example` copy karo:

```
cp .env.example .env
```

`.env` mein ye set karo:

| Variable | Value | Kya use hota hai |
|----------|-------|------------------|
| `VITE_SITE_URL` | `https://manyflix.example` (apna domain daalo) | SEO metadata aur sitemap generation |
| `VITE_TMDB_API_KEY` | apna TMDB API key | TMDB catalog metadata, recommendations, sitemap generation |
| `VITE_PLAYER_BASE_URL` | `https://vidly.pro/` (apna player origin) | Player embed URL: `/movie/{id}` ya `/tv/{id}/{s}/{e}` |
| `VITE_YANDEX_METRIKA_ID` | (optional) Yandex counter id | Yandex goal on content view |
| `VITE_CONTENT_REQUEST_API_URL` | (optional) content request endpoint | "Request content" in player |

> **Zaroori:** Bina `VITE_TMDB_API_KEY` ke live TMDB data nahi ayega aur sitemap generation skip ho jayega (warning print hoga, app chalta rahega). Bina `VITE_PLAYER_BASE_URL` ke player embed fallback URL `https://player.manyflix.example` use hoga.

---

## 3. Commands

| Kya karna hai | Command |
|--------------|---------|
| Dev server chalao | `npm run dev` (vite, port 8080) |
| Type check | `npx tsc -b` (zero errors expected) |
| Lint | `npm run lint` (eslint) |
| Production build | `npm run build` (runs `prebuild` → sitemap, then `vite build`) |
| Preview build | `npm run preview` |
| Sitemap only | `npm run generate:sitemap` |

---

## 4. Build — `@swc/core` masla (Android/Termux specific)

Project ka default `vite build` `@vitejs/plugin-react-swc` use karta hai, jiske liye `@swc/core` native binding chahiye hoti hai. Android/Termux (`aarch64`) par ye native binding available nahi hai (npm postinstall block hua tha), isliye:

```
npm run build   # ❌ Termux par fail ho sakta hai: "Failed to load native binding" @swc/core
```

**Workaround (sirf verify karne ke liye, production config change nahi kiya):**

```bash
# Esbuild-based throwaway config (project ki vite.config.ts ko chheda nahi gaya)
cat > vite.verify.config.mjs <<'EOF'
import { defineConfig } from "vite";
import path from "path";
export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "@": path.resolve(process.cwd(), "./src") } },
  build: {
    outDir: "/tmp/opencode/dist-verify",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("@tanstack/react-query")) return "react-query";
          if (id.includes("react-router")) return "router";
          if (id.includes("framer-motion")) return "motion";
          if (id.includes("@radix-ui")) return "radix";
          if (id.includes("lucide-react")) return "icons";
          if (id.includes("recharts")) return "recharts";
        },
      },
    },
  },
});
EOF
npx vite build --config vite.verify.config.mjs
rm -f vite.verify.config.mjs
```

Ye safal hua: 2,547 modules transform, code-split chunks bane, koi error nahi. Production server (non-Android) par default `npm run build` theek kaam karega.

> `vite.config.ts` mein koi change nahi kiya gaya — sirf esbuild se verify kiya gaya ki bundle ban raha hai ya nahi.

---

## 5. QA verification (kaise confirm karein ki sab theek hai)

```
cd ~/ManyFlix/ManyFlix-main

# 1. TypeScript — zero errors expected
npx tsc -b

# 2. Lint — 0 new errors vs baseline b8a8957 (baseline mein 76 pre-existing errors the)
npm run lint

# 3. Build verify (esbuild workaround, agar default vite build fail ho Termux par)
npx vite build --config <throwaway esbuild config>   # ya npm run build (non-Android par)

# 4. Dev server — manually routes check karo
npm run dev
# Kholein: /browse, /movies, /tv-shows, /new-popular, /my-list, /search, /discover, /anime, /top-rated, /about, /disclaimer
```

**Expected results:**
- `tsc -b`: `error TS` count = 0
- `npm run lint`: 76 errors (sab pre-existing, baseline ke barabar), 0 naye
- Build: bundle ban jata hai, koi syntax/runtime error nahi
- Dev mode: sare routes mount hote hain, koi crash nahi, koi console error nahi

---

## 6. Deployment

- Build output `dist/` folder mein aata hai (`vite build` default).
- Vercel par deploy karna ho toh: `vercel` CLI ya Git integration use karo.
- `vercel.json` pehle se maujood hai project root mein.
- Production mein `.env` variables set karna na bhulna (Vercel dashboard → Settings → Environment Variables).

---

## 7. Git branch aur commit

Branch: `redesign/cinematic-ui` (baseline `b8a8957` se). Sabhi changes uncommitted hain.

```
git checkout redesign/cinematic-ui
git add -A
git commit -m "feat: cinematic UI/UX redesign — Discover page, premium cards, restyled pages, search overhaul, media detail & player polish"
```

> **Merge/push mat karna bina user ki request ke.** User ko commit karwane ka kehna hai toh upar wala command chalao.

---

## 8. Agar koi problem aaye

| Masla | Solution |
|-------|----------|
| `vite build` fail `@swc/core` | Esbuild workaround use karo (point 4); ya non-Android machine par build karo. |
| `VITE_TMDB_API_KEY` missing | `.env` mein key daalo; warna sitemap skip hoga aur TMDB data nahi aayega. |
| `tsc -b` errors | Sirf pre-existing errors hone chahiye (baseline ke barabar). Agar naye errors aayein toh report karo. |
| Mobile bottom nav `/search` par dikh nahi rahi | Normal hai — mobile fullscreen search apna chrome use karta hai. |

---

**Prepared by:** Cinematic Redesign Agent  
**Date:** Sun Dec 27 2026  
**Branch:** `redesign/cinematic-ui`
