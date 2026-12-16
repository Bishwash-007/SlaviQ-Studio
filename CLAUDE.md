# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also type-checks)
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, extends `eslint-config-next` core-web-vitals + typescript)
- `npx tsc --noEmit` — type-check only

No test framework is set up yet. `eslint.config.mjs` ignores `.agents/` and `.claude/` (agent skill scripts).

## Stack

Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript (strict), Tailwind CSS v4, GSAP 3 (+ `@gsap/react`), React Hook Form + Zod, Resend. Marketing site for SlaviQ Studio, a growth agency.

Next.js here is newer than most training data. Before writing Next.js code, read the relevant guide under `node_modules/next/dist/docs/` (`app/`, `messages/` for error explanations, `llms.txt` as an index) rather than relying on memory.

## Design rules (from the owner)

- Dark site: ink `#0a0a0b`, bone text, single accent colour token `signal` (value set in `app/globals.css`). Tokens live in `app/globals.css` `@theme inline`; use `text-signal`/`bg-signal`, never hard-coded colours.
- **No section numbering** (no `01`, `(02) —`, `Step 03` labels) and **no monospace fonts**. Small labels use the `eyebrow` utility (Satoshi).
- Type: Clash Display for headings (`display` utility + `text-mega/giant/huge/big` fluid sizes), Satoshi for body. Both self-hosted in `app/fonts/` via `next/font/local`.
- Logo: `public/brand/slaviq-wordmark.png` (navbar, preloader) and `public/brand/slaviq-logo.png` (footer, OG image), keyed from `docs/Unknown.jpg`; rendered via `Wordmark`/`Logo` in `components/ui/QTail.tsx`. Favicons `app/icon.png`/`app/apple-icon.png` are the logo's Q.
- Recurring brand motif is the Q tail stroke (`components/ui/QTail.tsx`, `Q_TAIL_PATH`), drawn with DrawSVG in the preloader, hero and Process section.

## Architecture

- **Content** is typed data in `content/` (`site.ts`, `services.ts`, `work.ts`); pages are static. Case-study images in `public/work/` and `public/about/` are stand-ins to replace.
- **GSAP**: always import from `@/lib/gsap` (registers plugins once, defines `slaviq.out`/`slaviq.inOut` eases and `MOTION_QUERIES`). Every animation goes through `useGSAP` with a `scope`, inside a `gsap.matchMedia()` branch so `prefers-reduced-motion` gets no motion.
- **ScrollSmoother** (`components/motion/SmoothScroll.tsx`) wraps `<main>` + footer in the root layout, desktop/fine-pointer only. Consequences:
  - Fixed UI (Nav, Cursor, Preloader) must render *outside* it.
  - CSS `position: sticky` does not work inside it — pin with ScrollTrigger (see `ServicesStack`, `Process`, `Timeline`).
- **Intro gate** (`lib/intro.ts`): entrance animations (`SplitReveal`/`Reveal` with `intro`) wait until the first-visit preloader has lifted; after that they play on mount.
- **No page-transition animation** (removed at the owner's request); internal links are plain `next/link`. `components/motion/RouteChange.tsx` jumps ScrollSmoother to the top on link navigations (back/forward keep their position) and refreshes ScrollTrigger. Hidden routes kept alive by Cache Components' `<Activity>` clean up their effects, so returning to a page replays its entrance.
- **Pre-paint flags**: an inline script in `app/layout.tsx` sets `html.js`, `html.reduced`, `html.preloaded` (preloader shown once per session). `[data-reveal]` content is hidden under `html.js` until GSAP shows it.
- **Dynamic routes**: read `params` inside a `<Suspense>` child (see `app/work/[slug]/page.tsx`) so links share one prefetched App Shell.

## Contact form

`lib/validation/contact.ts` holds the single Zod schema used by both `components/contact/ContactForm.tsx` (RHF + `zodResolver`) and the server action `app/contact/actions.ts`, which sends via Resend. Spam protection: honeypot field `website` + minimum fill time. Email markup is in `emails/contact.ts` (escaped HTML strings, no React Email).

Env vars (see `.env.example`): `RESEND_API_KEY`, `CONTACT_EMAIL` (inbox for briefs), `CONTACT_FROM_EMAIL` (verified-domain sender; when unset the Resend test sender is used and visitor auto-replies are skipped), `NEXT_PUBLIC_SITE_URL`.

## Configuration that shapes how code must be written

`next.config.ts` enables:

- **`cacheComponents: true`** — data fetching is dynamic by default; opt into caching per page/component/function with the `use cache` directive (plus `cacheLife` / `cacheTag`). Next prerenders a static shell and streams dynamic parts, so uncached dynamic work generally needs a `<Suspense>` boundary or prerendering errors. Route segment configs like `export const runtime`, `dynamic`, `revalidate` are not the way to control caching here — `runtime` exports must not be used at all (Node.js runtime only). See `app/api-reference/config/next-config-js/cacheComponents.md` and `app/guides/migrating-to-cache-components.md` in the Next docs.
- **`partialPrefetching: true`** — `<Link>` prefetches only the static parts of routes by default; requires `cacheComponents`.
- **`experimental.agentFeedback: true`** — causes `next dev` to rewrite the feedback block in `AGENTS.md` (see its instructions).
- **Tailwind via Turbopack loader** — `*.css` files go through `@tailwindcss/turbopack` (there is no PostCSS config). Tailwind v4 is CSS-first: theme tokens live in `app/globals.css` under `@theme inline` (no `tailwind.config.*`).

## Conventions

- Import alias `@/*` maps to the repo root (e.g. `@/app/...`).
- Layouts/pages use the global, auto-generated route-typed props (`LayoutProps<"/">`, `PageProps<...>`) instead of hand-written prop types.
