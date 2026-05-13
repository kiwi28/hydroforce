# HydroForce — Design Document

## Overview

Website profesional pentru o firmă de curățenie prin presiune din Iași, România.  
Site-ul prezintă serviciile, permite clienților să trimită cereri de ofertă, și oferă un panou de administrare pentru gestionarea conținutului, programărilor și cererilor.

---

## Tech Stack

| Component | Technology | Version |
|---|---|---|
| Frontend | Next.js (App Router) | **16.2.4** |
| Backend/CMS | PocketBase | **0.38.0** |
| Runtime | Node.js | **24.x LTS** |
| Styling | Tailwind CSS v4 + shadcn/ui (v4 compatible) | latest |
| Language | TypeScript | strict mode |
| Containerization | Docker + Docker Compose | — |
| Hosting | VPS (user's own) | — |

### No Separate Backend Needed

PocketBase serves as the complete backend: database (SQLite), file storage, auth, and REST API. Next.js communicates directly with PocketBase via its auto-generated REST endpoints. No Express/Fastify/Node API layer required.

---

## Architecture

```
docker-compose.yml
├── nextjs (port 3000) — Frontend + Admin UI
│   └── Server Components → fetch from PocketBase (SSR)
│   └── Admin routes → PocketBase REST API (client-side)
│
└── pocketbase (port 8090) — Backend/CMS
    ├── Custom Dockerfile (downloads exact 0.38.0 binary)
    ├── SQLite database (persisted volume)
    ├── File storage (persisted volume)
    └── Auto-generated REST API
```

### PocketBase Docker Approach
No official Docker image exists. We create a minimal `pocketbase/Dockerfile` that:
1. Uses `alpine:3.21` as base
2. Downloads the exact PocketBase v0.38.0 linux/amd64 binary from GitHub Releases
3. Runs it with `--dir=/pb_data` for data persistence
4. This is reproducible, versioned, and doesn't depend on community images

### Data Flow
- **Public pages**: Next.js Server Components fetch data from PocketBase at request time (full SSR)
- **Contact form**: Client-side POST → Next.js API route (honeypot + time check) → PocketBase
- **Admin panel**: Client-side fetch (with PocketBase auth token) → PocketBase REST API
- **File uploads**: Direct to PocketBase's file storage via its API

---

## PocketBase Collections

### `services`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| name | text | Serviciu name (ro) |
| slug | text | URL slug |
| short_description | text | Card preview text |
| description | editor | Full detail text |
| icon | text | Emoji or icon identifier |
| images | file (multi) | Up to 5 images |
| order | number | Sort order |
| active | bool | Show/hide |

### `pricing_cards`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| name | text | e.g. "Basic", "Standard", "Premium" |
| price | number | In RON |
| features | json | Array of feature strings |
| highlighted | bool | Featured card (blue border) |
| order | number | Sort order |
| active | bool | Show/hide |

### `testimonials`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| client_name | text | |
| text | text | Testimonial content |
| rating | number | 1-5 |
| avatar | file | Optional client photo |
| order | number | |
| active | bool | |

### `faq`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| question | text | |
| answer | editor | Rich text answer |
| order | number | |
| active | bool | |

### `gallery_items`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| title | text | |
| service_id | relation | → services |
| before_image | file | Before photo |
| after_image | file | After photo |
| description | text | Optional |
| order | number | |
| active | bool | |

### `inquiries`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| name | text | Required |
| email | text | Required |
| phone | text | Required |
| message | text | Required |
| images | file (multi) | Max 5, optional |
| status | select | nou / vizualizat / programat / finalizat / ignorat |
| created | date | Auto |

### `calendar_events`
| Field | Type | Notes |
|---|---|---|
| id | text | auto |
| title | text | |
| start | date/time | |
| end | date/time | |
| status | select | programat / in-progres / finalizat / anulat |
| color | text | Hex color auto-assigned from status |
| inquiry_id | relation | → inquiries (optional) |
| notes | text | |
| client_name | text | |
| client_phone | text | |

### `users` (built-in PocketBase collection)
Used for admin authentication. All admin accounts have equal permissions.

---

## Routes / Sitemap

### Public Pages (SSR)
| Route | Page | Data Source |
|---|---|---|
| `/` | Acasă (Landing) | services, pricing_cards, testimonials, faq |
| `/servicii` | Servicii list | services (active) |
| `/servicii/[slug]` | Serviciu detail | services (by slug) |
| `/galerie` | Before/After gallery | gallery_items + services |
| `/despre-noi` | About | services (static + services count) |
| `/contact` | Contact + form | static |

### Protected Admin Routes
| Route | Purpose |
|---|---|
| `/admin` | Dashboard overview |
| `/admin/servicii` | CRUD services |
| `/admin/prețuri` | CRUD pricing cards |
| `/admin/galerie` | CRUD gallery items |
| `/admin/testimoniale` | CRUD testimonials |
| `/admin/faq` | CRUD FAQ entries |
| `/admin/cereri` | Inquiry list (color-coded) |
| `/admin/cereri/[id]` | Inquiry detail + programează |
| `/admin/calendar` | Calendar view + management |

---

## Contact Form — Spam Prevention

**Approach: Honeypot + Time-based check**

1. **Honeypot field**: Hidden input `name="website"` — real users never see/fill it. Bots auto-fill all fields. If `website` has a value → reject.
2. **Time check**: Record `pageLoadTimestamp` when form mounts. On submit, if `submittedAt - pageLoad < MIN_SUBMIT_TIME` → reject. The `MIN_SUBMIT_TIME` constant is stored in `constants.ts` (default: 3000ms).
3. **Rate limiting**: Simple IP-based rate limit via PocketBase's API rules or a server-side check (max 3 submissions per IP per hour).

### `constants.ts`
```typescript
export const MIN_SUBMIT_TIME_MS = 3_000; // reject submits faster than 3 seconds
export const MAX_IMAGES_PER_INQUIRY = 5;
export const MAX_IMAGE_SIZE_MB = 10;
export const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
export const RATE_LIMIT_MAX = 3; // max submissions per window
```

---

## Admin Panel Design

### Authentication
- PocketBase username/password auth (users collection)
- Protected via Next.js middleware that checks for valid PocketBase auth cookie
- All `/admin/*` routes redirect to `/admin/login` if unauthenticated

### Inquiries List (`/admin/cereri`)
- Cards with left color border indicating status
- Status badges with Romanian labels
- Color coding:
  - 🟡 **Nou** — `#F59E0B` amber
  - 🔵 **Vizualizat** — `#3B82F6` blue
  - 💠 **Programat** — `#0584EB` brand blue
  - 🟢 **Finalizat** — `#10B981` green
  - ⚪ **Ignorat** — `#9CA3AF` gray
- Filter by status dropdown
- Each card: client name, message preview, contact info, photo count, time ago
- Actions: Vezi detalii, Programează, Finalizează

### Calendar (`/admin/calendar`)
- Month grid view with Romanian locale (Luni first day)
- Side panel for selected day details
- Events displayed as colored bars/dots on day cells
- Color coding for event status:
  - 💠 **Programat** — `#0584EB`
  - 🟡 **In Progres** — `#F59E0B`
  - 🟢 **Finalizat** — `#10B981`
  - 🔴 **Anulat** — `#EF4444`
- Manual time interval input (start datetime + end datetime)
- Events can be standalone or linked to an inquiry
- Visual overlap detection: when multiple bookings overlap, render them side-by-side with distinct colors
- Click day → side panel shows all events for that day with time intervals

### Content Management Sections
Standard CRUD tables/lists for: services, pricing_cards, testimonials, faq, gallery_items.  
Each section: list view with sortable rows, add/edit form modal or page, delete with confirmation.

---

## Project Structure

```
hydroforce/
├── docker-compose.yml
├── Dockerfile
├── .dockerignore
├── .gitignore
├── CLAUDE.md
├── README.md
├── nextjs/
│   ├── Dockerfile
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── package.json
│   ├── components.json          # shadcn/ui config
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx       # Root layout
│   │   │   ├── page.tsx         # Landing page (SSR)
│   │   │   ├── servicii/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── galerie/page.tsx
│   │   │   ├── despre-noi/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── admin/
│   │   │   │   ├── layout.tsx   # Admin shell (auth check)
│   │   │   │   ├── page.tsx     # Dashboard
│   │   │   │   ├── login/page.tsx
│   │   │   │   ├── servicii/page.tsx
│   │   │   │   ├── preturi/page.tsx
│   │   │   │   ├── galerie/page.tsx
│   │   │   │   ├── testimoniale/page.tsx
│   │   │   │   ├── faq/page.tsx
│   │   │   │   ├── cereri/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   └── calendar/page.tsx
│   │   ├── components/
│   │   │   ├── ui/              # shadcn/ui components
│   │   │   ├── layout/          # Nav, Footer, AdminSidebar
│   │   │   ├── landing/         # Hero, ServiceCard, PricingCard, TestimonialCard, FAQ
│   │   │   ├── contact/         # ContactForm, ContactInfo
│   │   │   ├── gallery/         # BeforeAfterSlider
│   │   │   ├── admin/           # InquiryCard, CalendarView, ContentTable
│   │   │   └── shared/          # Reusable: ImageUpload, StatusBadge, etc.
│   │   ├── lib/
│   │   │   ├── pocketbase.ts    # PocketBase client
│   │   │   ├── constants.ts     # Configurable constants
│   │   │   ├── utils.ts         # Shared utilities
│   │   │   └── validators.ts    # Form validation
│   │   ├── hooks/               # Custom React hooks
│   │   └── types/               # TypeScript type definitions
│   └── public/
│       └── logo.svg
├── pocketbase/
│   ├── Dockerfile
│   └── pb_migrations/           # PocketBase migration files
├── scripts/
│   └── dev-reset.sh             # Reset dev DB with seed data
└── docs/
    └── superpowers/
        └── specs/
```

---

## Key Design Decisions

1. **shadcn/ui maximized**: Buttons, Cards, Inputs, Textareas, Selects, Dialogs, Calendars, Badges, Tables, Tabs, Sidebars — all from shadcn. Custom components only for: `BeforeAfterSlider`, `InquiryCard`, `CalendarView` (these are business-specific).

2. **SSR for all public pages**: `fetch` from PocketBase in Server Components. No client-side data fetching for public routes. Revalidated via `next.revalidate`.

3. **PocketBase SDK in browser**: Admin panel uses `pocketbase` JS SDK client-side with auth token. No Next.js API routes needed for admin CRUD.

4. **Next.js API route for contact form only**: The form submission goes through a Next.js API route (`/api/inquiry`) that validates the honeypot, checks time, and then forwards to PocketBase. This keeps spam prevention logic server-side (invisible to bots).

5. **DB replication for dev**: PocketBase migration files (`pb_migrations/`) are committed to git. A `dev-reset.sh` script seeds a fresh local DB with sample services, pricing, etc. Dev runs `docker compose up` and gets a working environment immediately.

6. **Mobile-first**: All Tailwind classes use mobile-first breakpoints (`md:`, `lg:`). Admin panels use responsive patterns: sidebar collapses to bottom nav on mobile, tables become card lists.

7. **TypeScript strict**: Full type coverage. PocketBase collection types generated as interfaces. No `any` types except for PocketBase SDK expand parameters.

---

## Spam Prevention Detail

The contact form uses a **server-side validation** approach:

```
Client sends → /api/inquiry (Next.js route handler)
  1. Read honeypot field "website" → if filled, return 200 (fake success, don't tell bot)
  2. Check submission timestamp - pageLoadTimestamp → if < MIN_SUBMIT_TIME_MS, return 200
  3. If both pass → POST to PocketBase inquiries collection
  4. Return success/error
```

The honeypot field is hidden from real users via CSS (`position:absolute; opacity:0; pointer-events:none; tab-index:-1`). Bots parsing HTML see a regular field and fill it.

This approach is invisible to humans, requires zero API keys or external services, and catches the vast majority of automated spam.

---

## Calendar Overlap Handling

When two calendar events overlap on the same day:
- Each event gets a distinct row in the day cell
- Events are rendered as colored bars proportional to their duration
- Overlapping events stack vertically
- Each event's color is determined by its status
- Hovering shows full details (title, time, client)
