# HydroForce Website — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Romanian-language power washing business website with public SSR pages, contact form with spam prevention, and admin panel (content CRUD, inquiry management, calendar) — all containerized with Docker Compose.

**Architecture:** Next.js 16.2.4 (App Router, full SSR for public pages) + PocketBase 0.38.0 (REST API, auth, storage). Admin uses PocketBase JS SDK client-side. Contact form goes through Next.js API route for server-side spam validation. Custom Dockerfiles for both services (no community images).

**Tech Stack:** Next.js 16.2.4, PocketBase 0.38.0, Node.js 24-alpine, Tailwind CSS v4, shadcn/ui (latest), TypeScript strict

**Spec reference:** `docs/superpowers/specs/2026-05-13-hydroforce-design.md`

---

## Phase 1: Foundation — Docker, Scaffolding, Config

### Task 1.1: Docker Compose + .gitignore + .dockerignore

**Files:**
- Create: `docker-compose.yml`
- Create: `.gitignore`
- Create: `.dockerignore`

- [ ] **Step 1: Create `.gitignore`**

```
node_modules/
.next/
out/
.env
.env.local
.env*.local
pb_data/
*.log
.DS_Store
.superpowers/
```

- [ ] **Step 2: Create `.dockerignore`**

```
node_modules
.next
out
.git
.gitignore
.env
.env.local
Dockerfile
docker-compose.yml
*.md
```

- [ ] **Step 3: Create `docker-compose.yml`**

```yaml
services:
  nextjs:
    build:
      context: ./nextjs
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - POCKETBASE_URL=http://pocketbase:8090
      - NODE_ENV=production
    depends_on:
      pocketbase:
        condition: service_healthy
    restart: unless-stopped

  pocketbase:
    build:
      context: ./pocketbase
      dockerfile: Dockerfile
    ports:
      - "8090:8090"
    volumes:
      - pb_data:/pb_data
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:8090/api/health"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped

volumes:
  pb_data:
```

- [ ] **Step 4: Commit** — `feat: add docker-compose for nextjs + pocketbase services`

---

### Task 1.2: PocketBase Dockerfile (exact v0.38.0)

**Files:**
- Create: `pocketbase/Dockerfile`

```dockerfile
FROM alpine:3.21

ARG PB_VERSION=0.38.0
ARG TARGETARCH=amd64

RUN apk add --no-cache wget ca-certificates

RUN wget -q https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip \
    && unzip pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip \
    && mv pocketbase /usr/local/bin/pocketbase \
    && chmod +x /usr/local/bin/pocketbase \
    && rm pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip

EXPOSE 8090
CMD ["pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb_data"]
```

- [ ] **Commit** — `feat: add pocketbase Dockerfile (v0.38.0)`

---

### Task 1.3: Scaffold Next.js 16.2.4

**Commands to run:**
```bash
cd /home/alexkiwi/projects/business/hydroforce
npx create-next-app@16.2.4 nextjs --typescript --tailwind --eslint --app --src-dir --no-import-alias --turbopack
```

**Files to modify:**
- `nextjs/package.json` — pin `next` to exact `16.2.4`
- `nextjs/tsconfig.json` — add `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitReturns": true`, `"forceConsistentCasingInFileNames": true`

- [ ] **Commit** — `feat: scaffold Next.js 16.2.4 with TypeScript strict`

---

### Task 1.4: Tailwind v4 + shadcn/ui + Brand Colors

**Commands:**
```bash
cd /home/alexkiwi/projects/business/hydroforce/nextjs
npm install -D @tailwindcss/postcss tailwindcss
```

**Files:**
- Create: `nextjs/postcss.config.mjs` — use `@tailwindcss/postcss` plugin
- Modify: `nextjs/src/app/globals.css` — Tailwind v4 `@import "tailwindcss"` with `@theme inline` block for brand colors
- Run: `npx shadcn@latest init` (New York style, Neutral base, CSS variables enabled)
- Run: `npx shadcn@latest add button card input textarea select dialog badge table tabs sheet separator avatar skeleton accordion label switch`

**Brand colors for globals.css `@theme` block:**
```
--color-navy-950: #050B1D
--color-navy-900: #070F25
--color-navy-800: #0A2A54
--color-brand-blue: #0584EB
--color-brand-cyan: #4FC1F0
--color-brand-mid: #2F97E4
--color-surface-light: #F4F6F8
--color-surface-white: #FDFDFD
--color-text-primary: #070F25
--color-text-secondary: #465468
--color-text-muted: #717886
--color-border-default: #D0D4DB
--color-border-light: #E2E2E2
```

- [ ] **Commit** — `feat: configure Tailwind v4 with brand colors + shadcn/ui`

---

### Task 1.5: TypeScript Types, Constants, PocketBase Client

**Files:**
- Create: `nextjs/src/types/index.ts` — all record interfaces (`ServiceRecord`, `PricingCardRecord`, `TestimonialRecord`, `FaqRecord`, `GalleryItemRecord`, `InquiryRecord`, `CalendarEventRecord`) + status type aliases + color maps (`INQUIRY_STATUS_LABELS`, `INQUIRY_STATUS_COLORS`, `CALENDAR_EVENT_STATUS_COLORS`)
- Create: `nextjs/src/lib/constants.ts` — `POCKETBASE_URL` from env, spam prevention (`MIN_SUBMIT_TIME_MS = 3000`, `MAX_IMAGES_PER_INQUIRY = 5`, `MAX_IMAGE_SIZE_MB = 10`), rate limiting, business info defaults
- Create: `nextjs/src/lib/pocketbase.ts` — `createServerClient()` (new instance per request), `createBrowserClient()` (singleton), `isAdminLoggedIn()`, `getActiveRecords()` helper

**Install:** `npm install pocketbase`

- [ ] **Commit** — `feat: add PocketBase client, TypeScript types, and constants`

---

### Task 1.6: Next.js Dockerfile (standalone output)

**Files:**
- Create: `nextjs/Dockerfile` — multi-stage build: `node:24-alpine` deps → builder → runner, `output: "standalone"`, non-root user
- Modify: `nextjs/next.config.ts` — add `output: "standalone"`

- [ ] **Commit** — `feat: add Next.js Dockerfile with standalone output`

---

### Task 1.7: CLAUDE.md

**File:** Create `CLAUDE.md` with: project overview, exact tech versions, dev setup commands, architectural patterns (SSR for public, client SDK for admin), brand colors, Romanian language convention, component naming conventions.

- [ ] **Commit** — `docs: add CLAUDE.md with project conventions`

---

## Phase 2: Layout Components

### Task 2.1: Root Layout + Nav + Footer + MobileNav

**Files:**
- Modify: `nextjs/src/app/layout.tsx` — wrap with `<Nav />` and `<Footer />`, Romanian `lang="ro"`, Geist fonts
- Create: `nextjs/src/components/layout/Nav.tsx` — sticky white header, logo (blue gradient square + "HydroForce"), 5 nav links with active state (text-16px as user requested), "Solicită Ofertă" blue CTA button, mobile menu trigger
- Create: `nextjs/src/components/layout/MobileNav.tsx` — shadcn `Sheet` component, slides from right, 5 nav links + CTA button, closes on navigation
- Create: `nextjs/src/components/layout/Footer.tsx` — dark navy bg (`bg-navy-900`), 4 columns (brand, nav links, contact, social/location), copyright

**Design notes:**
- Nav: white bg, `text-base` (16px), active link `text-navy-900 font-medium`
- Footer: `bg-navy-900`, light text, responsive grid
- Mobile: Sheet side="right", w-72, full-height

- [ ] **Commit** — `feat: add root layout, Nav, MobileNav, and Footer components`

---

## Phase 3: Public Pages (SSR)

### Task 3.1: Landing Page — Hero + SSR Shell

**Files:**
- Create: `nextjs/src/components/landing/Hero.tsx` — full-width gradient (`from-navy-900 to-navy-800`), headline "Curățenie Profesională prin Presiune" with "prin Presiune" in brand-blue, two CTAs (primary blue + outline)
- Modify: `nextjs/src/app/page.tsx` — server component, `export const dynamic = "force-dynamic"`, fetches `services`, `pricing_cards`, `testimonials`, `faq` in parallel via `getActiveRecords()`, renders Hero + 4 sections

- [ ] **Commit** — `feat: add hero section and landing page SSR shell`

---

### Task 3.2: Landing Page Sections

**Files:**
- Create: `nextjs/src/components/landing/ServicePreview.tsx` — white bg, 4-column grid, cards with icon + name + short_description, hover border-blue
- Create: `nextjs/src/components/landing/PricingSection.tsx` — light gray bg, 3-column cards, highlighted card has blue border + "POPULAR" badge, features list + "Alege" button
- Create: `nextjs/src/components/landing/TestimonialSection.tsx` — white bg, 3-column cards, star ratings, blue left border, italic quotes
- Create: `nextjs/src/components/landing/FaqSection.tsx` — light gray bg, shadcn Accordion, accordion first item open

- [ ] **Commit** — `feat: add ServicePreview, PricingSection, TestimonialSection, FaqSection`

---

### Task 3.3: Services, Gallery, About Pages (SSR)

**Files:**
- Create: `nextjs/src/app/servicii/page.tsx` — header gradient, grid of service cards (photo from PocketBase, icon, name, short_description)
- Create: `nextjs/src/app/servicii/[slug]/page.tsx` — back link, 2-column (image + info), description, CTA
- Create: `nextjs/src/app/galerie/page.tsx` — before/after image pairs with labels, fetched from `gallery_items`
- Create: `nextjs/src/app/despre-noi/page.tsx` — company story, stat counters

- [ ] **Commit** — `feat: add Services list/detail, Gallery, About pages (SSR)`

---

## Phase 4: Contact Form + Spam Prevention

### Task 4.1: Contact Page + Form + API Route

**Files:**
- Create: `nextjs/src/app/contact/page.tsx` — header gradient, 2-column (form + contact info)
- Create: `nextjs/src/components/contact/ContactForm.tsx` — client component: name/email/phone (required), file upload (max 5, JPEG/PNG/WebP), honeypot hidden field, time-based spam check via `loadTimeRef`, success/error/loading states
- Create: `nextjs/src/components/contact/ContactInfo.tsx` — contact cards (phone, WhatsApp, email, location), Google Maps embed
- Create: `nextjs/src/app/api/inquiry/route.ts` — POST handler: honeypot check → time check → validate → `pb.collection("inquiries").create(data)` with files

**Spam prevention (server-side):**
1. Honeypot field `name="website"` — if filled, return 200 silently
2. Time check: `Date.now() - loadTimestamp < MIN_SUBMIT_TIME_MS` → return 200 silently
3. Pass both → create record with status "nou"

- [ ] **Commit** — `feat: add contact page with form, spam prevention, and API route`

---

## Phase 5: Admin Authentication

### Task 5.1: Admin Login + Auth Shell + Sidebar + Dashboard

**Files:**
- Create: `nextjs/src/app/admin/login/page.tsx` — centered card, username/password, PocketBase users collection auth
- Create: `nextjs/src/app/admin/layout.tsx` — wraps in `AdminShell`
- Create: `nextjs/src/components/admin/AdminShell.tsx` — checks auth, redirects to /admin/login, renders sidebar + main
- Create: `nextjs/src/components/admin/AdminSidebar.tsx` — dark sidebar, two nav groups (Conținut / Operațional), active state, logout
- Create: `nextjs/src/app/admin/page.tsx` — 4 stat cards (inquiries, new, services, events) fetched from PocketBase

- [ ] **Commit** — `feat: add admin auth, sidebar, dashboard, and login page`

---

## Phase 6: Admin Content CRUD

### Task 6.1: Services CRUD (Reference Pattern)

**Files:**
- Create: `nextjs/src/app/admin/servicii/page.tsx`

**Pattern (reused for all CRUD pages):**
- Client component, loads records on mount via `pb.collection().getFullList()`
- shadcn Table listing all records with sortable columns
- "Adaugă" button → shadcn Dialog with form fields
- Edit button → pre-fills Dialog, Delete button → `confirm()` then `pb.collection().delete()`
- Form fields: name, slug, short_description, description (textarea), icon, order (number), active (Switch)

- [ ] **Commit** — `feat: add admin services CRUD page`

---

### Task 6.2: Pricing, Gallery, Testimonials, FAQ CRUD

**Files:**
- Create: `nextjs/src/app/admin/preturi/page.tsx` — fields: name, price (number), features (JSON textarea), highlighted (Switch), order, active
- Create: `nextjs/src/app/admin/galerie/page.tsx` — fields: title, service_id (Select), before_image (file), after_image (file), description, order, active
- Create: `nextjs/src/app/admin/testimoniale/page.tsx` — fields: client_name, text, rating (1-5), avatar (file), order, active
- Create: `nextjs/src/app/admin/faq/page.tsx` — fields: question, answer (textarea), order, active

All follow the same Table+Dialog CRUD pattern from Task 6.1.

- [ ] **Commit** — `feat: add admin CRUD pages for pricing, gallery, testimonials, FAQ`

---

## Phase 7: Admin Inquiries

### Task 7.1: Inquiry List (Color-Coded) + Detail Page

**Files:**
- Create: `nextjs/src/components/admin/InquiryStatusBadge.tsx` — colored pill from `INQUIRY_STATUS_COLORS`
- Create: `nextjs/src/app/admin/cereri/page.tsx` — status filter dropdown + search, legend dots, cards with left color border, action buttons per status
- Create: `nextjs/src/app/admin/cereri/[id]/page.tsx` — detail view, status change, "Programează" form creates calendar_event + updates inquiry

**Color coding:** Nou=amber, Vizualizat=blue, Programat=brand-blue, Finalizat=green, Ignorat=gray

- [ ] **Commit** — `feat: add admin inquiries list with color coding and detail page`

---

## Phase 8: Admin Calendar

### Task 8.1: Month Calendar Grid + Events + Overlap Handling

**Files:**
- Create: `nextjs/src/components/admin/CalendarView.tsx`
- Create: `nextjs/src/app/admin/calendar/page.tsx`

**CalendarView:** Month grid (Luni first, Romanian month/day names), day cells with colored event bars, overlap stacking via `findOverlaps()`, click day → side panel with events, add form (title, datetime start/end, status, notes, client info)
**Event colors:** programat=#0584EB, in-progres=#F59E0B, finalizat=#10B981, anulat=#EF4444

- [ ] **Commit** — `feat: add admin calendar with month grid, overlap handling, and event management`

---

## Phase 9: Dev Tooling & Final Integration

### Task 9.1: Dev Scripts + Schema Setup

**Files:**
- Create: `scripts/setup-schema.sh` — curl commands creating all 7 PocketBase collections via API (exact field definitions from spec)
- Create: `scripts/dev-reset.sh` — `docker compose down -v && docker compose up -d`, runs setup-schema.sh
- Make both executable: `chmod +x scripts/*.sh`

- [ ] **Commit** — `feat: add dev reset and schema setup scripts`

---

### Task 9.2: Build & Integration Verification

- [ ] `docker compose build` — both services build without errors
- [ ] `docker compose up -d` + `curl localhost:8090/api/health` — PocketBase returns 200
- [ ] `bash scripts/setup-schema.sh` — all 7 collections created
- [ ] `cd nextjs && npm run build` — zero TypeScript errors, successful build
- [ ] Create admin user via PocketBase UI (`http://localhost:8090/_/`)
- [ ] Smoke test: landing page, contact form, admin login, inquiry management, calendar

- [ ] **Commit** — `chore: final integration verification`

---

## Implementation Order

Tasks execute **sequentially** in order listed. Each phase depends on the previous. Tasks within a phase can run in parallel if using subagent-driven development.

1. **Foundation** (1.1-1.7) → Docker, scaffold, config, types
2. **Layout** (2.1) → Nav, Footer, MobileNav
3. **Public Pages** (3.1-3.3) → Landing, Services, Gallery, About
4. **Contact** (4.1) → Form + API route + spam prevention
5. **Admin Auth** (5.1) → Login, sidebar, dashboard
6. **Admin CRUD** (6.1-6.2) → Content management pages
7. **Admin Inquiries** (7.1) → Color-coded list + detail + scheduling
8. **Admin Calendar** (8.1) → Month grid + events + overlaps
9. **Dev Tooling** (9.1-9.2) → Scripts + verification
