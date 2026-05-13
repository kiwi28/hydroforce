# HydroForce

Website profesional pentru HydroForce — firmă de curățenie prin presiune din Iași, România.

## Tech Stack

- **Frontend:** Next.js 16.2.4 (App Router, TypeScript strict)
- **Backend/CMS:** PocketBase 0.38.0
- **Styling:** Tailwind CSS v4 + shadcn/ui (New York style)
- **Runtime:** Node.js 24-alpine
- **Containerization:** Docker + Docker Compose

## Getting Started

```bash
# Start development environment
docker compose up -d

# PocketBase admin UI
open http://localhost:8090/_/

# Next.js dev server (after Docker is up)
cd nextjs && npm run dev
```

## Architecture

- **Public pages:** Next.js Server Components fetch from PocketBase at request time (full SSR). All public pages use `export const dynamic = "force-dynamic"`.
- **Admin panel:** Client-side PocketBase JS SDK with auth token. No separate API routes needed.
- **Contact form:** Goes through Next.js API route (`/api/inquiry`) for server-side spam validation (honeypot + time check).
- **No separate backend needed.** PocketBase handles DB, auth, file storage, and REST API.

## Brand Colors

- Navy: #050B1D, #070F25, #0A2A54
- Blue: #0584EB (primary), #4FC1F0 (cyan), #2F97E4 (mid)
- Surface: #F4F6F8 (light), #FDFDFD (white)
- Tailwind classes: `bg-navy-900`, `text-brand-blue`, `bg-surface-light`, etc.

## Conventions

- **Language:** All user-facing text in Romanian (`ro`)
- **Components:** PascalCase, files in kebab-case
- **Imports:** Use `@/` path alias for src directory
- **Types:** All PocketBase collection types in `src/types/index.ts`
- **Constants:** Configurable values in `src/lib/constants.ts`
- **Commits:** Conventional commits (`feat:`, `fix:`, `chore:`, `docs:`) in Romanian or English

## Key Files

| File | Purpose |
|---|---|
| `nextjs/src/lib/pocketbase.ts` | PocketBase client (server + browser) |
| `nextjs/src/lib/constants.ts` | Configurable constants |
| `nextjs/src/types/index.ts` | TypeScript interfaces + status maps |
| `nextjs/src/app/` | Next.js App Router pages |
| `pocketbase/Dockerfile` | PocketBase container (v0.38.0 binary) |
| `docker-compose.yml` | Service orchestration |
