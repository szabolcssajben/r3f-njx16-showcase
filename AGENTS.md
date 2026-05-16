# Project: R3F Showcase (Next.js 16 + React Three Fiber)

Interactive 3D asset viewer/editor built with Next.js App Router and React Three Fiber. See `PROJECT-README.md` for planned features and current status.

## Commands

- `npm run dev` — start dev server (Turbopack is the default bundler in Next.js 16; no `--turbopack` flag needed)
- `npm run build` — production build
- `npm run lint` — runs `eslint` directly (`next lint` is removed in Next.js 16)
- `npm run start` — start production server
- `npm run format` — format all files with Prettier
- `npm run format:check` — check formatting without writing
- `npm run test` — run tests once (Vitest)
- `npm run test:watch` — run tests in watch mode

## Verification order

`npm run format:check` → `npm run lint` → `npm run build` → `npm run test`

## Next.js 16 breaking changes most likely to trip up agents

These are the ones that differ from common training data patterns:

- **Async request APIs** — `cookies()`, `headers()`, `draftMode()`, route `params`, and `searchParams` are **fully async**. You must `await` them; synchronous access is removed.
- **`middleware.ts` → `proxy.ts`** — the file and export are renamed. Edge runtime is not supported in proxy; use nodejs runtime.
- **`next lint` removed** — lint via the ESLint CLI directly. The `eslint` config option in `next.config.*` is also removed.
- **ESLint flat config** — uses `eslint.config.mjs` (ESLint 9 format with `defineConfig`), not legacy `.eslintrc`.
- **`cacheLife` / `cacheTag` stable** — import directly from `next/cache`; the `unstable_` prefix is removed.
- **`experimental.turbopack` → top-level `turbopack`** — Turbopack config is no longer under `experimental`.
- **`revalidateTag` now requires a second argument** — a `cacheLife` profile string (e.g. `'max'`).
- **Full upgrade reference**: `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`

## React Three Fiber notes

- **`<Canvas>` must be in a Client Component** — it requires `"use client"` at the top of the file. The root layout (`app/layout.tsx`) is a Server Component and cannot host Canvas directly.
- Three.js type definitions come from `@types/three`

## Tailwind CSS v4

- **CSS-first configuration** — there is no `tailwind.config.js` and none should be created. Theme tokens are defined via `@theme inline` in `app/globals.css`.
- PostCSS integration uses `@tailwindcss/postcss` plugin (`postcss.config.mjs`).

## Architecture

- **Single-package npm project** — no monorepo, no workspaces.
- **App Router** — all route code lives in `app/` (no `src/` directory).
- **Path alias**: `@/*` maps to the project root (`tsconfig.json`).
- **Root layout** (`app/layout.tsx`) is a Server Component. Any browser-only code (R3F Canvas, hooks, event handlers) must go in Client Components (`"use client"`).
- **Mobile First Approach** - for easier development and iteration.

## Code Core Principles

- Break down the UI into self-contained, reusable modules. Each module should encapsulate its own logic, styles, and tests, following the Single Responsibility Principle.
- Use shared components and utility functions to avoid code duplication. Leverage design systems and component libraries.
- Use clear project structures, coding conventions, and documentation. Favour composition over inheritance and enforce linting and formatting standards.
- Use Lower Camel Case (camelCase)
- JSDoc Style comments for functions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->
