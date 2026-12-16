# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also type-checks)
- `npm run start` — serve the production build
- `npm run lint` — ESLint (flat config in `eslint.config.mjs`, extends `eslint-config-next` core-web-vitals + typescript)
- `npx tsc --noEmit` — type-check only
- `npm run db:generate` / `npm run db:migrate` — Drizzle migrations (`drizzle/`, schema in `lib/db/schema.ts`); `db:studio` to browse
- `npm run db:seed` — idempotent seed: copies `content/*.ts` into Neon, uploads stand-in photos, creates the first admin and emails a set-password link

No test framework is set up yet. `eslint.config.mjs` ignores `.agents/` and `.claude/` (agent skill scripts).

## Stack

Next.js 16.5 (App Router, Turbopack), React 19.3, TypeScript (strict), Tailwind CSS v4, GSAP 3 (+ `@gsap/react`), React Hook Form + Zod, Resend, Neon Postgres + Drizzle, Better Auth (self-hosted), Neon Object Storage (S3 API). Marketing site for SlaviQ Studio, a growth agency, plus an admin dashboard at `/admin`.

Next.js here is newer than most training data. Before writing Next.js code, read the relevant guide under `node_modules/next/dist/docs/` (`app/`, `messages/` for error explanations, `llms.txt` as an index) rather than relying on memory.

## Design rules (from the owner)

- Dark site: ink `#0a0a0b`, bone text, single accent colour token `signal` (value set in `app/globals.css`). Tokens live in `app/globals.css` `@theme inline`; use `text-signal`/`bg-signal`, never hard-coded colours.
- **No section numbering** (no `01`, `(02) —`, `Step 03` labels) and **no monospace fonts**. Small labels use the `eyebrow` utility (Satoshi).
- Type: Clash Display for headings (`display` utility + `text-mega/giant/huge/big` fluid sizes), Satoshi for body. Both self-hosted in `app/fonts/` via `next/font/local`.
- Logo: `public/brand/slaviq-wordmark.png` (navbar, preloader) and `public/brand/slaviq-logo.png` (footer, OG image), keyed from `docs/Unknown.jpg`; rendered via `Wordmark`/`Logo` in `components/ui/QTail.tsx`. Favicons `app/icon.png`/`app/apple-icon.png` are the logo's Q.
- Recurring brand motif is the Q tail stroke (`components/ui/QTail.tsx`, `Q_TAIL_PATH`), drawn with DrawSVG in the preloader, hero and Process section.

## Architecture

- **Route groups**: `app/layout.tsx` is bare (html, fonts, boot script). `app/(site)/` holds the marketing pages and their chrome (Nav, ScrollSmoother, Footer, Cursor, Preloader). `app/admin/`, `app/login`, `app/reset-password` sit outside it and get none of the GSAP chrome.
- **Content** lives in Neon and is edited in the admin. Public pages read it through `lib/content.ts` (`'use cache'` + `cacheTag("projects" | "services" | "site")` + `cacheLife("max")`), so they stay prerendered; every admin server action that writes calls `updateTag(...)` for the matching tag. `content/*.ts` is seed data only (plus `site.name/url/nav`, still read directly). `public/about/` images are static; project images live in the bucket.
- **GSAP**: always import from `@/lib/gsap` (registers plugins once, defines `slaviq.out`/`slaviq.inOut` eases and `MOTION_QUERIES`). Every animation goes through `useGSAP` with a `scope`, inside a `gsap.matchMedia()` branch so `prefers-reduced-motion` gets no motion.
- **ScrollSmoother** (`components/motion/SmoothScroll.tsx`) wraps `<main>` + footer in the root layout, desktop/fine-pointer only. Consequences:
  - Fixed UI (Nav, Cursor, Preloader) must render *outside* it.
  - CSS `position: sticky` does not work inside it — pin with ScrollTrigger (see `ServicesStack`, `Process`, `Timeline`).
- **Intro gate** (`lib/intro.ts`): entrance animations (`SplitReveal`/`Reveal` with `intro`) wait until the first-visit preloader has lifted; after that they play on mount.
- **No page-transition animation** (removed at the owner's request); internal links are plain `next/link`. `components/motion/RouteChange.tsx` jumps ScrollSmoother to the top on link navigations (back/forward keep their position) and refreshes ScrollTrigger. Hidden routes kept alive by Cache Components' `<Activity>` clean up their effects, so returning to a page replays its entrance.
- **Pre-paint flags**: an inline script in `app/layout.tsx` sets `html.js`, `html.reduced`, `html.preloaded` (preloader shown once per session). `[data-reveal]` content is hidden under `html.js` until GSAP shows it.
- **Dynamic routes**: read `params` inside a `<Suspense>` child (see `app/work/[slug]/page.tsx`) so links share one prefetched App Shell.

## Admin dashboard (`/admin`)

- **Auth**: Better Auth in `lib/auth.ts` (Drizzle adapter, email+password, `disableSignUp: true`, admin plugin). Roles `admin` / `editor` in `lib/permissions.ts` (shared with `lib/auth-client.ts`). Invites = `auth.api.createUser` + `requestPasswordReset` with `?invite=1`; the same reset flow serves invites and forgotten passwords (`/reset-password`).
- **Better Auth swallows errors thrown by `sendResetPassword`**; `takeMailFailure(email)` in `lib/auth.ts` is how callers learn an email failed. Use it after any `requestPasswordReset`.
- **Access control**: `proxy.ts` only does an optimistic cookie check. Real checks are `requireUser()` / `requireAdmin()` from `lib/dal.ts`, called at the top of **every** admin page component and **every** admin server action. Layouts are not a security boundary.
- **Cache Components**: admin pages render a static shell; anything reading the session sits in `<Suspense>`. Client components using `usePathname`/`useSearchParams` must also be inside `<Suspense>` (see `NavLink` in `components/admin/Sidebar.tsx`) or dynamic routes fail to prerender.
- **Structure**: reads in `lib/admin/queries.ts` (server-only, uncached), writes in colocated `app/admin/**/actions.ts` returning `ActionResult` (`lib/admin/result.ts`). Zod schemas in `lib/validation/admin/` are shared by RHF forms and actions. UI primitives in `components/admin/ui.tsx` (`cx` uses tailwind-merge so later utilities override earlier ones).
- **Uploads**: browser asks `createUpload` for a 5-minute presigned PUT, uploads straight to the bucket, then `confirmUpload` HEAD-checks the object and records a `media` row. The bucket is **private** (Neon can't change access level after creation), so images are served by `app/media/[...key]/route.ts` at `/media/<key>` with immutable cache headers. Neon storage needs `forcePathStyle: true` and `requestChecksumCalculation: "WHEN_REQUIRED"` (`lib/storage.ts`).
- **Drizzle gotcha**: column refs inside raw `sql` subqueries render unqualified; write those subqueries in plain SQL with table-qualified names (see `listTeam`). Better Auth timestamps are `timestamp` without zone, stored as UTC.
- **Rate limiting** (production only) is stored in Postgres (`rate_limit` table) so it holds across serverless instances: 5 sign-in attempts/minute, 3 reset requests/5 minutes.
- The contact form has its own limit (5 briefs per visitor per 10 minutes) via `lib/rate-limit.ts`, which shares the `rate_limit` table using `contact:`-prefixed keys and hashed IPs.
- **Session cookie cache is deliberately off**: it can keep a revoked session alive, and suspensions/password changes must apply immediately. Don't re-enable it.
- **Migrations are not run on deploy.** Run `npm run db:migrate` against the target database before pushing code that needs a new migration.
- Scripts that import app modules run with `tsx --conditions=react-server --env-file=.env` (because of `server-only`).

## Contact form

`lib/validation/contact.ts` holds the single Zod schema used by both `components/contact/ContactForm.tsx` (RHF + `zodResolver`) and the server action `app/(site)/contact/actions.ts`, which first saves the brief as a `lead` row (the admin inbox) and then emails via Resend (`lib/email.ts`); an email failure doesn't fail the submission. Spam protection: honeypot field `website` + minimum fill time. Email markup is in `emails/contact.ts` (escaped HTML strings, no React Email).

Env vars (see `.env.example`): `RESEND_API_KEY`, `CONTACT_EMAIL` (inbox for briefs), `CONTACT_FROM_EMAIL` (verified-domain sender; when unset the Resend test sender is used, visitor auto-replies are skipped, and invites only reach the Resend account owner), `NEXT_PUBLIC_SITE_URL`, `NEON_DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAIL`/`ADMIN_NAME` (seed), `AWS_ENDPOINT_URL_S3`/`AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`/`AWS_REGION` (Neon Object Storage) and `STORAGE_BUCKET`. `AUTH_URL`/`JWKS_URL` (Neon Auth) are unused.

## Configuration that shapes how code must be written

`next.config.ts` enables:

- **`cacheComponents: true`** — data fetching is dynamic by default; opt into caching per page/component/function with the `use cache` directive (plus `cacheLife` / `cacheTag`). Next prerenders a static shell and streams dynamic parts, so uncached dynamic work generally needs a `<Suspense>` boundary or prerendering errors. Route segment configs like `export const runtime`, `dynamic`, `revalidate` are not the way to control caching here — `runtime` exports must not be used at all (Node.js runtime only). See `app/api-reference/config/next-config-js/cacheComponents.md` and `app/guides/migrating-to-cache-components.md` in the Next docs.
- **`partialPrefetching: true`** — `<Link>` prefetches only the static parts of routes by default; requires `cacheComponents`.
- **`experimental.agentFeedback: true`** — causes `next dev` to rewrite the feedback block in `AGENTS.md` (see its instructions).
- **Tailwind via Turbopack loader** — `*.css` files go through `@tailwindcss/turbopack` (there is no PostCSS config). Tailwind v4 is CSS-first: theme tokens live in `app/globals.css` under `@theme inline` (no `tailwind.config.*`).

## Conventions

- Import alias `@/*` maps to the repo root (e.g. `@/app/...`).
- Layouts/pages use the global, auto-generated route-typed props (`LayoutProps<"/">`, `PageProps<...>`) instead of hand-written prop types.
