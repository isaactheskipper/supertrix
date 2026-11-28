# Supertrix Events — Editorial

A brand-new editorial website experiment for Supertrix Events, built from scratch as an
independent project. It is not a continuation of any earlier Supertrix redesign.

Business facts, services, project names, contact details and social links were verified from
the public website at <https://supertrixevents.co.ke/>. No clients, awards, statistics or
testimonials have been invented. The event photographs are the company's own public images,
converted to optimised WebP assets in `public/images`.

**Live site:** <https://supertrix.pages.dev> (Cloudflare Pages, root deployment).  
The GitHub Pages workflow also builds the same source at `/supertrix/` using `VITE_BASE_PATH`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173 — Vite + concierge API on one port
```

Production build and preview:

```bash
npm run build
npm run preview  # http://localhost:4173 — serves dist + concierge API
```

`npm run dev:vite` starts Vite alone (no API); the concierge then falls back to its error state.

## Structure

- `src/data/site.ts` — verified business content, single source of truth
- `src/pages/` — Home, Studio, Services, Work, Gallery, Contact and 404
- `src/components/` — header, footer, capabilities list, gallery/lightbox, scroll rail, shared blocks
- `src/lib/motion.ts` — GSAP/ScrollTrigger setup and shared reveal choreography
- `src/components/Concierge.tsx` — floating AI concierge UI
- `src/styles/concierge.css` — concierge styling
- `shared/concierge.json` — the editable, verified knowledge source for the concierge
- `server.mjs` — dev/production server and the `/api/chat` endpoint
- `.env.example` — AI provider configuration
- `src/styles/` — tokens, base, components, sections and motion layers
- `public/images/` — 40 optimised WebP frames from the company's real event photography
- `public/brand/` — the official logo lockup and favicons derived from the company's own logo asset
- `public/fonts/` — self-hosted Instrument Serif and Inter woff2 files
- `scripts/` — one-off asset preparation and browser QA harnesses

## Design and motion

Palette: deep ink, warm ivory, stone and a single champagne accent, with burgundy reserved
for editorial accents drawn from the company's own wedding styling. Typography pairs
Instrument Serif (display, including italic accents) with Inter (interface and body).

Motion is GSAP + ScrollTrigger only: a masked hero entrance, a scrubbed parallax hero,
a scroll-linked word-fill manifesto, one pinned five-chapter process sequence on desktop,
scoped scroll reveals, a progress rail and restrained CSS hover states. On phones the real
hero composition sticks while the hero photograph reveals beneath it, then releases. The gallery
lightbox uses the Radix Dialog primitive (the foundation shadcn builds on) for focus
management and keyboard behaviour. `prefers-reduced-motion` renders the full static page.

The header uses a translucent dark surface so navigation stays legible over bright and dark
imagery. All bordered surfaces use one radius scale, and the enquiry form is a white panel.

## Contact behaviour

There is no form backend. The enquiry form composes a real message and hands it to WhatsApp or
the visitor's email client; the page says so plainly and never simulates a submission.

## Supertrix Concierge

A floating concierge is available on every route. Its knowledge source is `shared/concierge.json`
— verified services, process, projects, contact details and routes. Suggested prompts, wording and
intents all live there, so the assistant can be updated without touching the UI.

The server endpoint `POST /api/chat` validates input, applies a simple per-IP rate limit and keeps
the API key server-side. With a provider key configured (see `.env.example`), it calls an
OpenAI-compatible chat endpoint with a grounded system prompt. Without a working key — or if the
provider fails — it answers from the verified intent list in "quick answers" mode and says so in
the panel status. It never invents prices, availability, clients or confirmations.

Configure by copying `.env.example` to `.env`. The verified local setup uses the NVIDIA NIM
model `nvidia/nemotron-3.5-lightning-30b-a3b` with `chat_template_kwargs.enable_thinking=false`;
the key stays in `.env` on the server. An OpenAI-compatible provider also works. Keys are never
sent to the browser.

## Deployment

`.github/workflows/deploy.yml` builds and publishes the subpath variant to GitHub Pages on every
push to `main` (`VITE_BASE_PATH=/supertrix/`). Cloudflare Pages builds at the root with the default
`/` base and uses `public/_redirects` for SPA fallback. Post-build only emits subpath route files
and `404.html` for the GitHub Pages variant.

GitHub Pages and Cloudflare Pages cannot run `server.mjs`. The Pages build therefore uses the same verified knowledge
source locally for honest "quick answers" (`VITE_STATIC_CHAT=true` in the workflow, and auto-detected
from Cloudflare's `CF_PAGES` build variable). To restore live AI on a static host, deploy `server.mjs`
to a Node-compatible provider and set `VITE_CHAT_API_BASE` to that service's URL. No API key is ever
placed in the frontend or workflow.
