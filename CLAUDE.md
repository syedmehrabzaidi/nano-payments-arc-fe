# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — start Next.js dev server (default: http://localhost:3000)
- `npm run build` — production build
- `npm run start` — run the built app
- `npm run lint` — ESLint (flat config, extends `eslint-config-next/core-web-vitals` + `/typescript`)

No test runner is configured.

The backend URL is read from `NEXT_PUBLIC_API_URL` in `.env.local` (default `http://localhost:8000/api/v1`). The frontend assumes a separate backend service is running at that URL — none of the routes under `src/app/api/` exist; this is a pure client of an external REST API.

## Architecture

**LearnArc** is the frontend for a pay-per-consumption learning platform. Users are billed in USDC on Arc (Circle Nanopayments) at sub-cent rates as they consume content. The frontend's job is to drive the consumption events that trigger nanopayments on the backend and to render the live billing state back to the user.

### Three consumption flows (all client-billed)

Each "learn" surface meters consumption locally and posts to the backend, which performs the on-chain nanopayment and returns a `Transaction` with `tx_hash`:

| Flow | Page | Trigger | Endpoint | Rate |
|---|---|---|---|---|
| Video | `src/app/learn/video/[id]/page.tsx` | `setInterval` heartbeat every 60s while playing | `consumption.recordVideoWatch(lessonId, 1)` | $0.005/min |
| PDF | `src/app/learn/pdf/[id]/page.tsx` | First view of a page (deduped via `Set<number>`) | `consumption.recordPdfRead(lessonId, 1)` | $0.002/page |
| Chat | `src/app/chat/[courseId]/page.tsx` | Each user message | `consumption.recordChatMessage(courseId)` then `chat.sendMessage` | $0.003/msg |

When changing billing logic, keep the heartbeat/dedup/per-message pattern intact — the backend trusts these client-driven units.

### API layer (`src/lib/api.ts`)

Single thin wrapper over `fetch`. Important conventions:

- Auth is a JWT stored in `localStorage.access_token`, attached as `Authorization: Bearer ...`. There is no auth context or middleware — every API call reads from localStorage directly. `Navbar.tsx` reads it on mount to decide login state.
- All responses are wrapped in `ApiResponse<T> = { message, status_code, data: T | null }`. Always read `res.data` (may be null), as in every existing call site.
- Endpoints are grouped by namespace: `auth`, `courses`, `admin`, `consumption`, `chat`, `wallet`. Add new calls to the matching namespace rather than inventing new modules.
- A few pages bypass the wrapper and call `fetch` directly to hit endpoints not yet in the wrapper (e.g. `GET /lessons/:id`, `GET /courses/:id` in the chat/video/pdf pages). When you add those to `api.ts`, migrate the inline fetches.

### Routing

Next.js App Router. All pages under `src/app/` are `"use client"`; there is no server-side data fetching, no route handlers, and no server actions. Three top-level role surfaces:

- Student: `/`, `/courses`, `/courses/[id]`, `/learn/video/[id]`, `/learn/pdf/[id]`, `/chat/[courseId]`, `/dashboard`
- Admin: `/admin`, `/admin/courses/new`, `/admin/lessons/new`
- The `Navbar` shows admin links unconditionally — there is no role gate yet.

`src/components/{admin,chat,course,dashboard,pdf,ui,video}/` directories exist but are empty. Only `components/layout/Navbar.tsx` is populated. New shared UI should land in these directories rather than inside route folders.

### Styling

Tailwind v4 via `@tailwindcss/postcss` (no `tailwind.config.*` — config is inline in `src/app/globals.css` using `@theme inline` and CSS variables: `--primary`, `--accent`, `--muted`, etc.). Use the semantic class names (`bg-primary`, `text-muted`) the Navbar already uses, not raw `blue-600` hex-equivalents, when adding to themed surfaces. The `cn()` helper in `src/lib/utils.ts` is `twMerge(clsx(...))` — use it for any conditional class composition.

### Path alias

`@/*` → `./src/*` (configured in `tsconfig.json`). Always use `@/lib/api`, `@/types`, etc. — never relative `../../`.
