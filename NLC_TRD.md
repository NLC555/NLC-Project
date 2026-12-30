# NLC — Technical Requirements Document (TRD)

| Field | Value |
| :--- | :--- |
| **Document ID** | `NLC-TRD-001` |
| **Document Title** | NLC Unified Corporate & Business Platform — Technical Requirements Document |
| **Version** | `1.0.0` |
| **Status** | Draft — Architecture Baseline (Pending Technical & Business Sign-Off) |
| **Created / Audited Date** | 2026-12-27 |
| **Workspace Inspected** | `f:\NLC` |
| **Companion Documents** | [NLC_PRD.md](file:///f:/NLC/NLC_PRD.md) · [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md) |
| **Primary Stack Constraints** | Supabase (PostgreSQL, Auth, Storage, RLS, Edge Functions) · GitHub SCM & CI/CD · Provider-Independent Payment Architecture |

> [!IMPORTANT]
> **Documentation-Only Deliverable**
> No project files were modified, no dependencies installed, no database migrations executed, and no Supabase tables created during this audit. All schemas, folder structures, YAML workflows, and TypeScript interfaces in this document are **implementation blueprints** for the engineering team.

---

## Table of Contents

1. [Complete Project Audit (20-Point Baseline)](#1-complete-project-audit-20-point-baseline)
2. [System Architecture](#2-system-architecture)
3. [Frontend Architecture](#3-frontend-architecture)
4. [Database Architecture (Supabase PostgreSQL)](#4-database-architecture-supabase-postgresql)
5. [Supabase Implementation](#5-supabase-implementation)
6. [API Architecture](#6-api-architecture)
7. [Payment-Ready Architecture (Provider-Independent)](#7-payment-ready-architecture-provider-independent)
8. [Animation Architecture](#8-animation-architecture)
9. [Security Architecture](#9-security-architecture)
10. [Deployment Architecture](#10-deployment-architecture)
11. [Testing Strategy](#11-testing-strategy)
12. [Development Roadmap (Phases 1–11)](#12-development-roadmap-phases-111)
13. [Technical & Delivery Risk Analysis](#13-technical--delivery-risk-analysis)
14. [Glossary & Cross-References](#14-glossary--cross-references)

---

## 1. Complete Project Audit (20-Point Baseline)

### 1.1 Inspection Scope & Limitations
- **Inspected Directory:** `f:\NLC` recursively (including hidden files/folders via PowerShell `-Force`).
- **Limitations:** No application code, `package.json`, `.env*`, `.git`, `supabase/`, or CI/CD files exist in the workspace. No live Supabase project, GitHub remote, or hosting dashboard was accessible or inspected. Accordingly, **no secrets or credentials were encountered or exposed**.

### 1.2 Local Workstation Environment Snapshot (Observed Read-Only)
| Tool | Status | Observed Version / Path | Notes |
| :--- | :--- | :--- | :--- |
| `node` | Installed | `v24.14.0` | Compatible with modern LTS-targeted tooling (verify pinned LTS version in `.nvmrc` / `engines` — e.g., Node 22 LTS for CI parity). |
| `npm` | Installed | `11.9.0` | Available; `pnpm` not installed. |
| `pnpm` | Not Found | — | Standardize package manager (`npm` vs `pnpm`) before Phase 1. |
| `git` | Installed | `2.56.0.windows.1` | Local `.git` repository **not initialized** in `f:\NLC` (`Test-Path f:\NLC\.git` → `False`). |
| `supabase` CLI | Not Found | — | Needed locally (or via `npx supabase`) for migrations, types generation, and RLS testing. |
| `ffmpeg` / `ffprobe` | Installed | `9.0.1` (WinGet Gyan build) | Available for media optimization/transcoding during Phase 2. |

### 1.3 20-Point Project Audit Matrix

| # | Audit Area | Existing Implementation | Missing Implementation | Incorrect / Inefficient Implementation | Recommended Improvement |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Root directory & folder structure** | Only `f:\NLC\Resources\` exists with 3 media files. | Entire repo layout (`src/`, `supabase/`, `public/`, `.github/`, docs organization, `README.md`, `.gitignore`). | Unstructured `Resources/` with raw unoptimized media at root. | Initialize Git & scaffold structure defined in §3.2; keep raw masters out of `public/` and Git LFS/cloud storage. |
| 2 | **Frontend architecture** | None (0% implemented). | Framework, build system, TypeScript config, App/router setup. | N/A | Adopt **Next.js (App Router) + TypeScript + Tailwind CSS** (justified in §3.1; pending `GAP-TEC-001`). |
| 3 | **Existing pages & routes** | None. | `/`, `/about`, `/contact`, `/logistics/*`, `/construction/*`, `/admin/*`, `/legal/*`. | N/A | Implement route map in §3.3 using shared layout + division route groups. |
| 4 | **Components & reusable UI** | None. | Design-system primitives, header/footer, division switcher, cards, modals, forms, tables. | N/A | Build cohesive token-driven component library once for both divisions (§3.4). |
| 5 | **Styling system & design tokens** | Visual color palette only implicitly present inside `NLC Logistics Construction Emblem.png`. | CSS variables, Tailwind theme tokens, typography config, dark/light surface rules. | No documented token layer or WCAG contrast pairings. | Codify tokens from PRD §6.3 into Tailwind `@theme` / CSS custom properties with division data-attributes (`data-division`). |
| 6 | **Animation implementations** | None. | Motion system, reduced-motion hooks, scroll/hover interactions. | N/A | Apply strict 7-library responsibility matrix (§8) to avoid bloat and overlap. |
| 7 | **Installed dependencies** | None (`package.json` absent). | Dependencies, lockfile, ESLint/Prettier, test runner. | N/A | Pin exact versions, enable Dependabot/Renovate, restrict heavy libs to lazy chunks. |
| 8 | **Backend integrations** | None. | Supabase SDK clients (browser/server/admin), Edge Functions, notification adapter. | N/A | Implement typed Supabase architecture (§5–§6). |
| 9 | **Supabase config & database** | None (`supabase/` directory absent). | Schema migrations, seed scripts, RLS policies, indexes, triggers, Storage buckets. | N/A | Create normalized schema (§4) managed solely via versioned SQL migrations. |
| 10 | **Authentication implementation** | None. | Internal staff login, session middleware, RBAC checks, MFA option. | N/A | Supabase Auth SSR cookies + `has_role()` helper + zero public self-signup (§5.2). |
| 11 | **Existing API integrations** | None. | Enquiry Edge Function, signed upload flow, email notifications, future payment adapter. | N/A | Clean split between PostgREST reads/admin CRUD and Edge Function privileged ops (§6). |
| 12 | **Environment variables & config** | None (no `.env*` files found). | `.env.example`, runtime Zod env validation, secret hygiene rules. | N/A | Define `.env.example` with placeholders only (§5.8); validate server/public env at boot. |
| 13 | **Existing forms & validation** | None. | Contact, Logistics enquiry/quote, Construction enquiry/consultation/RFP forms, Zod schemas. | N/A | Single shared Zod schema package validated client-side, Edge Function-side, and DB-constraint-side. |
| 14 | **Asset & media management** | 3 raw files in `Resources/` (emblem PNG + 2 MP4 videos — see §1.4 forensics). | SVG logo suite, transparent dark/light variants, favicons, compressed WebM/MP4, poster frames, CDN/Storage organization. | **Critical:** `42926-434300944.mp4` is **40.66 MiB / 20.86 Mbps** with embedded GPS metadata; `download.mp4` uses deprecated `yuvj420p` mismatch; PNG emblem lacks alpha channel (`Format24bppRgb`). | Verify commercial licensing, strip metadata, transcode to WebM+MP4 (`faststart`, `≤5 MB`), generate posters, commission SVG vector logo suite. |
| 15 | **Responsive implementation** | None. | Mobile/tablet/desktop grid, touch-target compliance, mobile drawer, hero video fallbacks. | N/A | Mobile-first Tailwind breakpoints with graceful WebGL/video downgrade (§3.9). |
| 16 | **Error handling** | None. | `error.tsx`, `not-found.tsx`, structured API error envelope, retry UX, monitoring. | N/A | Implement unified error contract (§6.4) + Sentry/error boundary reporting. |
| 17 | **Security implementation** | None. | RLS, CSP/HSTS headers, rate limiting, anti-bot, upload validation, secret scanning. | Raw drone video leaks embedded GPS coordinates (`+21.3159+105.6229`). | Strip all EXIF/container metadata on ingestion; enforce full security posture (§9). |
| 18 | **Performance & SEO** | None. | SSR/SSG HTML, metadata, `sitemap.xml`, `robots.txt`, JSON-LD, Web Vitals budgets. | Uncompressed 40.66 MiB video would devastate LCP and mobile bandwidth. | Next.js `next/image`, self-hosted fonts, optimized video posters, Lighthouse CI gates. |
| 19 | **Deployment configuration** | None (no `.git`, no `.github/workflows`, no `vercel.json`/`wrangler.toml`). | Git repo, branching, CI/CD, staging/prod environments, rollback runbook. | N/A | Establish 3-layer deployment architecture separating GitHub, Frontend Host, and Supabase (§10). |
| 20 | **Limitations & incomplete items** | Entire platform is unbuilt; business catalog data, legal identity, and provider choices are absent. | Confirmed services, real projects, fleet specs, contact info, licensing docs. | Generic filenames (`download.mp4`, `42926-434300944.mp4`) indicate possible stock/AI provenance. | Resolve blocking items in [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md) before Phase 2/4/5 content freeze. |

### 1.4 Forensic Audit of Existing Media Assets (`f:\NLC\Resources\`)

| Attribute | `NLC Logistics Construction Emblem.png` | `42926-434300944.mp4` | `download.mp4` |
| :--- | :--- | :--- | :--- |
| **Exact Size** | `1,635,466` bytes (`1.56 MiB`) | `42,635,080` bytes (`40.66 MiB`) | `1,291,804` bytes (`1.23 MiB`) |
| **Candidate Role** | Parent Brand Emblem | Construction Division Hero Video | Logistics Division Hero Video |
| **Visual Content** | "NLC / NARAYANA / LOGISTICS & CONSTRUCTION", container truck, excavator, wheel loader, building frame, crane | Aerial drone view of active concrete slab, rebar columns, scaffolding, concrete pump, workers | Golden-hour white cab semi-truck hauling blue shipping container along port gantry-crane corridor |
| **Resolution / FPS** | `1536 × 1024` px (3:2) | `1920 × 1080` px @ `29.97` fps (490 frames) | `1920 × 1080` px @ `30.00` fps (155 frames) |
| **Duration / Audio** | Static image | `16.35 s` / **No audio stream** | `5.17 s` / **No audio stream** |
| **Format / Codec** | PNG, `Format24bppRgb` (**no alpha**) | H.264 High@L4.0 (`avc1`), `yuv420p`, `has_b_frames: 2` | H.264 High@L4.0 (`avc1`), **`yuvj420p`**, `color_range: tv` / `bt709` |
| **Bitrate** | N/A | **`20.86 Mbps`** (excessive for web) | `2.00 Mbps` |
| **Embedded Metadata** | Opaque white background | `handler_name: "DJI.AVC"`, `encoder: Lavf58.20.100`, **GPS `location: +21.3159+105.6229+70.899994/`** (northern Vietnam) | `encoder: Lavf61.7.100`, `language: und` |
| **Dominant Colors Sampled** | Black/Obsidian `#000000`–`#202020`, Amber Gold `#C07000`–`#F0A000`, Maritime Blue `#002040`–`#104070` | Flat daylight grey concrete & steel tones | Warm golden-hour sky, deep steel blue container, dark asphalt |
| **Required Action** | Commission transparent SVG vector master + compact navbar monogram + dark-mode variant + favicon | **Verify license/ownership** · strip all GPS metadata · transcode MP4+WebM (`≤5 MB`, `faststart`) · color-grade/scrim · export poster WebP · rename `construction-hero.*` | **Verify license/ownership** · re-encode `yuvj420p` → `yuv420p` MP4+WebM (`faststart`) · verify 5.17 s loop smoothness · export poster WebP · rename `logistics-hero.*` |

---

## 2. System Architecture

### 2.1 High-Level Architecture Diagram
GitHub (source control & CI/CD), the Frontend Hosting Platform (application runtime & global CDN), and Supabase (managed backend, DB, Auth, Storage, Edge Functions) are **strictly distinct architectural layers**.

```mermaid
flowchart TB
    subgraph Users["Users & External Systems"]
        Visitor["Public Visitors & Customers (Browser / Mobile)"]
        Staff["Internal Staff (Admin / Content / Sales)"]
        FuturePG["External Payment Provider (TBD — Dormant)"]
    end

    subgraph DevOps["Layer 1: Source Control & CI/CD (GitHub)"]
        GHRepo["GitHub Repository (Source, Migrations, Docs)"]
        GHAct["GitHub Actions (Lint, Typecheck, Test, Build, Migrate)"]
    end

    subgraph Host["Layer 2: Frontend Application Hosting (Vercel / Cloudflare Pages TBD)"]
        CDN["Global Edge CDN (Static Assets, SSG/ISR HTML, Posters)"]
        NextApp["Next.js App Router (Public Site + /admin Console)"]
    end

    subgraph Supa["Layer 3: Backend Platform (Supabase)"]
        Auth["Supabase Auth (SSR Cookies, RBAC, Optional MFA)"]
        PostgREST["PostgREST API (RLS-Enforced Reads & Admin CRUD)"]
        PG[("PostgreSQL Database (Normalized Schema + Audit Logs)")]
        Storage["Supabase Storage (Public Media + Private Enquiry Files)"]
        Edge["Supabase Edge Functions (Deno/TS Privileged APIs)"]
    end

    subgraph Ext["Auxiliary Services (Providers TBD)"]
        Email["Transactional Email / Messaging (TBD)"]
        Bot["Anti-Bot Verification (Turnstile / hCaptcha TBD)"]
        Mon["Error Monitoring & Analytics (Sentry / PostHog TBD)"]
    end

    GHRepo --> GHAct
    GHAct -->|"Deploy Build"| NextApp
    GHAct -->|"Apply Migrations"| PG

    Visitor -->|"HTTPS"| CDN
    CDN --> NextApp
    Staff -->|"HTTPS"| NextApp

    NextApp -->|"Public Reads (Anon Key + RLS)"| PostgREST
    NextApp -->|"Admin Auth / Session"| Auth
    NextApp -->|"Admin CRUD (User JWT + RLS)"| PostgREST
    NextApp -->|"Submit / Upload / Pay API"| Edge
    NextApp -->|"Public Media URLs"| Storage
    NextApp -->|"Telemetry"| Mon

    Edge -->|"Service Role (Server-Only)"| PG
    Edge -->|"Signed Upload / Read URLs"| Storage
    Edge -->|"Verify Token"| Bot
    Edge -->|"Send Alerts"| Email
    Edge <-->|"Future Adapter + Signed Webhooks"| FuturePG
    PostgREST --> PG
    Auth --> PG
```

### 2.2 Architectural Decision Summary

| Decision Area | Chosen / Recommended Approach | Status | Key Rationale |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router) + React + TypeScript + Tailwind CSS** | `[PROPOSED]` (`GAP-TEC-001`) | Best-in-class SSR/SSG/ISR SEO for corporate marketing pages, built-in `next/image` & `next/font`, route-level code splitting (keeps `/admin` lightweight and isolates 3D/Lottie chunks), native Supabase SSR cookie integration. |
| **Frontend Hosting** | **Vercel** (primary recommendation) or **Cloudflare Pages** (alternative) | `[PROPOSED]` (`GAP-TEC-002`) | GitHub itself **does not** execute SSR Next.js servers. Vercel offers zero-config Next.js App Router, preview deploys per PR, edge caching, and security headers; Cloudflare Pages/OpenNext is a cost-effective alternative. |
| **Backend & Database** | **Supabase (PostgreSQL, Auth, Storage, RLS, Edge Functions)** | `[CONFIRMED]` | Unified managed platform meeting project constraints; RLS enforces multi-role/multi-division authorization directly at the database layer. |
| **SCM & CI/CD** | **GitHub + GitHub Actions** | `[CONFIRMED]` | Native PR checks, branch protection, secret scanning, automated Supabase migration promotion, and deployment orchestration. |
| **Payment Architecture** | **Adapter Interface + DB Ledger + Webhook Idempotency + Feature Flag** | `[CONFIRMED]` | Provider-independent (`TBD`); dormant until business approval; supports PCI-DSS SAQ A hosted checkout without storing card data. |
| **Multi-Division Design** | **Single Modular Monolith (`division_id` scoped)** | `[CONFIRMED]` | Prevents duplicated code, deploys, and DB logic between Logistics & Construction while isolating themes, routes, and workflows. |

---

## 3. Frontend Architecture

### 3.1 Framework Evaluation

| Criterion | **Next.js (App Router) — Recommended** | Vite + React SPA | Astro (+ React Islands) |
| :--- | :--- | :--- | :--- |
| **SEO (SSR/SSG/Dynamic Slugs)** | Excellent (native SSG/ISR/SSR + Metadata API + JSON-LD) | Weak (client-side only; requires extra prerender/SSR hacks) | Excellent (static-first HTML) |
| **Dual-Division + `/admin` App** | Excellent (single app cleanly routes SSG public + dynamic `/admin`) | Good for `/admin`, weak for public SEO | Awkward for rich interactive `/admin` dashboard |
| **Supabase Auth SSR** | First-class (`@supabase/ssr` middleware) | Client-only token handling | Manual integration overhead |
| **Bundle Control & Image Opt.** | Built-in `next/image`, `next/font`, dynamic imports | Manual setup for images/fonts/prerendering | Very light public JS |
| **Hosting Ecosystem** | Vercel / Cloudflare Pages / Docker | GitHub Pages / Netlify / Cloudflare | Vercel / Cloudflare / Netlify |
| **Verdict** | **Recommended** for NLC's hybrid corporate + dynamic portfolio + admin + future payment flows | Not recommended for SEO-critical corporate site | Viable only if `/admin` were a separate app |

### 3.2 Recommended Repository Folder Structure

```text
nlc-platform/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                  # Lint, typecheck, unit tests, build
│   │   ├── db-migrate.yml          # Staging/Prod Supabase migrations
│   │   └── security.yml            # Secret scan & dependency audit
│   └── pull_request_template.md
├── docs/                           # PRD, TRD, Gap Analysis, ADRs
├── public/
│   ├── brand/                      # SVG logo suite, favicon, OG images
│   └── media/                      # Optimized local static fallback posters (optional)
├── src/
│   ├── app/
│   │   ├── (public)/               # Public site shell (header, footer, Lenis)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            # Corporate gateway ('/')
│   │   │   ├── about/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── legal/[slug]/page.tsx
│   │   │   ├── logistics/          # data-division="logistics"
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── services/page.tsx
│   │   │   │   ├── services/[slug]/page.tsx
│   │   │   │   ├── fleet/page.tsx
│   │   │   │   ├── enquire/page.tsx
│   │   │   │   ├── quote/page.tsx
│   │   │   │   └── track/page.tsx  # Feature-flagged P2 placeholder
│   │   │   └── construction/       # data-division="construction"
│   │   │       ├── layout.tsx
│   │   │       ├── page.tsx
│   │   │       ├── services/page.tsx
│   │   │       ├── services/[slug]/page.tsx
│   │   │       ├── projects/page.tsx
│   │   │       ├── projects/[slug]/page.tsx
│   │   │       ├── equipment/page.tsx
│   │   │       ├── enquire/page.tsx
│   │   │       └── quote/page.tsx
│   │   ├── (admin)/                # Isolated internal workspace (no heavy motion libs)
│   │   │   └── admin/
│   │   │       ├── login/page.tsx
│   │   │       ├── layout.tsx      # Auth + RBAC guard
│   │   │       ├── page.tsx        # Dashboard overview
│   │   │       ├── enquiries/page.tsx
│   │   │       ├── enquiries/[id]/page.tsx
│   │   │       ├── quotes/page.tsx
│   │   │       ├── services/page.tsx
│   │   │       ├── projects/page.tsx
│   │   │       ├── assets/page.tsx # Unified fleet & equipment CRUD
│   │   │       ├── media/page.tsx
│   │   │       ├── payments/page.tsx # Dormant until payments_enabled
│   │   │       └── settings/page.tsx
│   │   ├── pay/                    # Future payment return/status routes (gated)
│   │   │   └── status/page.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── error.tsx
│   │   ├── not-found.tsx
│   │   └── layout.tsx              # Root HTML, fonts, global tokens, reduced-motion
│   ├── components/
│   │   ├── ui/                     # Primitives (Button, Input, Dialog, Badge, Skeleton)
│   │   ├── layout/                 # Header, DivisionSwitcher, Footer, Breadcrumbs
│   │   ├── motion/                 # Reveal, SmoothScrollProvider, MagneticButton
│   │   ├── sections/               # Shared HeroVideo, StatsBand, CTASection, Gallery
│   │   ├── forms/                  # Shared EnquiryForm, FileUploader, AntiBotWidget
│   │   ├── divisions/
│   │   │   ├── logistics/          # Logistics-only visual sections / route view
│   │   │   └── construction/       # Construction-only project timeline / gallery
│   │   └── admin/                  # DataTable, StatusBadge, MediaPicker, RichEditor
│   ├── lib/
│   │   ├── env.ts                  # Zod-validated public/server env loader
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser anon client
│   │   │   ├── server.ts           # SSR cookie client
│   │   │   └── middleware.ts       # Auth session refresh helper
│   │   ├── api/                    # Typed Edge Function & query wrappers
│   │   ├── validation/             # Shared Zod schemas (mirrored by Edge Functions)
│   │   ├── payments/               # Provider-independent PaymentProviderAdapter contract
│   │   ├── seo.ts                  # Metadata & JSON-LD builders
│   │   └── utils.ts
│   ├── types/
│   │   └── database.types.ts       # Auto-generated via Supabase CLI
│   └── styles/
│       └── globals.css             # Tailwind + NLC design tokens
├── supabase/
│   ├── config.toml
│   ├── migrations/                 # Timestamped SQL migrations
│   ├── seed.sql                    # Divisions, roles, baseline non-sensitive config
│   ├── functions/
│   │   ├── _shared/                # CORS, Zod, auth, payment adapter interface
│   │   ├── submit-enquiry/
│   │   ├── create-upload-url/
│   │   ├── notify-enquiry/
│   │   ├── admin-invite-user/
│   │   ├── create-payment-intent/  # Dormant / feature-flagged
│   │   ├── verify-payment/         # Dormant / feature-flagged
│   │   └── payment-webhook-handler/# Dormant / feature-flagged
│   └── tests/                      # pgTAP RLS isolation tests
├── tests/
│   ├── unit/
│   └── e2e/                        # Playwright specs
├── .env.example                    # Placeholder keys ONLY
├── next.config.ts
├── tsconfig.json
└── package.json
```

### 3.3 Routing & Rendering Strategy

| Route Pattern | Rendering Mode | Cache / Revalidation | Auth | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `/` | SSG / ISR | Revalidate `3600s` (or on-demand webhook) | Public | Corporate gateway with dual-division split hero. |
| `/about`, `/legal/[slug]` | SSG / ISR | Revalidate `86400s` | Public | Low-churn corporate/legal pages. |
| `/contact` | SSG shell + Client Form | Static shell | Public | Submits to `submit-enquiry` Edge Function. |
| `/logistics`, `/construction` | SSG / ISR | Revalidate `1800s` | Public | Applies `data-division` CSS variable overrides. |
| `/*/services`, `/*/services/[slug]` | SSG / ISR (`generateStaticParams`) | On-demand via Admin publish | Public | SEO-critical service catalogs. |
| `/logistics/fleet`, `/construction/equipment` | SSR or ISR | Revalidate `1800s` | Public | Supports URL-param category filters. |
| `/construction/projects`, `/projects/[slug]` | SSR / ISR | On-demand via Admin publish | Public | Portfolio filtering & case study gallery. |
| `/*/enquire`, `/*/quote` | SSG shell + Client Form | No-store for submission | Public | Pre-fills `?service=` query param cleanly. |
| `/admin/**` | **Dynamic SSR** | `no-store` | **Staff JWT + RBAC** | Zero public caching; excluded from `sitemap.xml` & indexed `noindex`. |
| `/pay/**` | **Dynamic SSR** | `no-store` | Signed Token / Session | Dormant behind `payments_enabled` flag. |

### 3.4 Component Hierarchy & Reuse Rule
- **Shared Core (`components/ui/`, `sections/`, `forms/`):** Never copy-paste card/form components into separate Logistics and Construction folders. Configure behavior via props + `division: 'logistics' | 'construction'` + CSS token scoping (`data-division="logistics"` / `data-division="construction"`).
- **Division-Specific Components (`components/divisions/`):** Reserved strictly for genuinely unique UI (e.g., Construction project phase gallery lightbox vs. Logistics route/tracking lookup).

### 3.5 State Management
| State Category | Solution | Rationale |
| :--- | :--- | :--- |
| **Public Server Data** | React Server Components (RSC) + Next.js cache | Zero client waterfall, optimal SEO, smallest bundle. |
| **Filters / Search / Tabs** | URL Search Params (`?status=ongoing&category=...`) | Shareable, bookmarkable, works cleanly on reload. |
| **Form State** | **React Hook Form** + `@hookform/resolvers/zod` | Performant uncontrolled inputs, schema parity with backend. |
| **Admin Mutations / Lists** | **TanStack Query** (loaded only inside `/admin`) | Cache invalidation, optimistic UX, pagination, retry control. |
| **Minimal UI State** | React Context / **Zustand** (only if needed for nav drawer / gallery modal) | Avoid Redux/heavy global stores where URL/RSC suffice. |

### 3.6 Form, API Communication, Error & Loading Patterns
- **Form Validation:** Single Zod schemas in `src/lib/validation/` imported by React Hook Form on client **and** mirrored in `supabase/functions/_shared/`.
- **Error Handling:** Route-level `error.tsx` & `global-error.tsx` (friendly recovery UI, never leaks DB internals); typed `Result<T, AppError>` helper in `src/lib/api/`; inline accessible form errors with `aria-live="polite"`.
- **Loading States:** Structural skeleton components (`loading.tsx` matching exact layout geometry to eliminate CLS); disabled button with inline spinner preserving width during form submission.
- **Responsive Architecture:** Mobile-first CSS (`sm:640`, `md:768`, `lg:1024`, `xl:1280`, `2xl:1536`); fluid typography via `clamp()`; hero video falls back to poster image on reduced-motion / `Save-Data` / slow connections; touch targets `≥44px`.

---

## 4. Database Architecture (Supabase PostgreSQL)

### 4.1 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    roles ||--o{ profiles : "assigns"
    divisions ||--o{ profiles : "scopes (nullable=all)"
    divisions ||--o{ services : "offers"
    divisions ||--o{ assets_catalog : "showcases"
    divisions ||--o{ projects : "owns"
    divisions ||--o{ enquiries : "receives"
    divisions ||--o{ payment_transactions : "tags"

    projects ||--o{ project_media : "has ordered media"
    services ||--o{ enquiries : "referenced by"
    projects ||--o{ enquiries : "referenced by"
    assets_catalog ||--o{ enquiries : "referenced by"

    profiles ||--o{ enquiries : "assigned to"
    enquiries ||--o{ enquiry_attachments : "includes"
    enquiries ||--o| quote_requests : "extends"
    enquiries ||--o{ enquiry_status_logs : "audits"
    profiles ||--o{ enquiry_status_logs : "performed by"

    enquiries ||--o{ payment_transactions : "linked to"
    quote_requests ||--o{ payment_transactions : "settled by"
    payment_transactions ||--o{ payment_webhook_events : "updated by"
    payment_transactions ||--o{ payment_reconciliation_logs : "audited in"
```

### 4.2 Architectural Refinements Over Candidate List
- **Unified `assets_catalog` table added:** Serves **both** Logistics fleet/vehicles and Construction heavy equipment using `division_id` + `asset_type` + JSONB `specifications`. Eliminates duplicate schemas, CRUD UIs, and RLS policies.
- **Added `enquiry_status_logs`:** Provides an immutable audit trail of lead assignments, status transitions, and internal notes for governance and sales accountability.
- **Added `payment_reconciliation_logs` (future-ready):** Tracks scheduled/manual reconciliation outcomes comparing NLC DB vs. external provider reports without mutating transaction rows blindly.
- **Soft-delete / Publish Discipline:** Public-facing tables use `is_published` + `sort_order` + timestamps rather than destructive hard deletes wherever foreign keys exist.

### 4.3 Custom PostgreSQL Enum Types (or CHECK Constraints)
Using explicit `TEXT` + `CHECK` constraints (preferred for easier future schema migrations compared to immutable Postgres `ENUM` types):
- `division_slug`: `'logistics' | 'construction'`
- `asset_category`: `'truck' | 'trailer' | 'container' | 'van' | 'excavator' | 'loader' | 'crane' | 'compactor' | 'other'` *(extensible)*
- `project_status`: `'completed' | 'ongoing' | 'upcoming'`
- `enquiry_type`: `'contact' | 'service_enquiry' | 'shipment_enquiry' | 'project_enquiry' | 'consultation_request' | 'quote_request'`
- `enquiry_status`: `'new' | 'in_review' | 'contacted' | 'quoted' | 'won' | 'closed' | 'archived'`
- `payment_status`: `'initiated' | 'pending' | 'authorized' | 'captured' | 'succeeded' | 'failed' | 'cancelled' | 'partially_refunded' | 'refunded' | 'disputed'`

### 4.4 Detailed Table Specifications

*(All `id` PKs use `uuid DEFAULT gen_random_uuid()`; all timestamps use `timestamptz NOT NULL DEFAULT now()`; standard `updated_at` trigger attached to mutable tables.)*

#### 1. `roles`
Defines RBAC role catalog (`super_admin`, `admin`, `content_manager`, `sales_rep`, `finance_viewer` [future]).
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `code` | `text` | No | — | **UNIQUE**, CHECK lowercase snake_case |
| `display_name` | `text` | No | — | Human label |
| `description` | `text` | Yes | `null` | Scope description |
| `created_at` | `timestamptz` | No | `now()` | — |

#### 2. `divisions`
Seeded with two core rows: `logistics` and `construction`.
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `slug` | `text` | No | — | **UNIQUE**, e.g., `'logistics'`, `'construction'` |
| `name` | `text` | No | — | Display title |
| `tagline` | `text` | Yes | `null` | Division summary |
| `hero_media_url` | `text` | Yes | `null` | Storage path / URL |
| `hero_poster_url` | `text` | Yes | `null` | Fallback poster image |
| `accent_hex` | `text` | Yes | `null` | E.g., `#164875` / `#B56B00` |
| `contact_email` | `text` | Yes | `null` | Division desk email (`[TBD]`) |
| `contact_phone` | `text` | Yes | `null` | Division desk phone (`[TBD]`) |
| `is_active` | `boolean` | No | `true` | Soft toggle |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | Audit |

#### 3. `profiles`
Internal staff profiles extending `auth.users` (public visitors never get rows).
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | — | **PK**, **FK → `auth.users(id)` ON DELETE CASCADE** |
| `role_id` | `uuid` | No | — | **FK → `roles(id)` ON DELETE RESTRICT** |
| `division_id` | `uuid` | Yes | `null` | **FK → `divisions(id)` ON DELETE SET NULL** (`null` = access to both divisions for admins) |
| `full_name` | `text` | No | — | Staff name |
| `email` | `text` | No | — | **UNIQUE**, synced from auth |
| `is_active` | `boolean` | No | `true` | Disabled users blocked by RLS |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_profiles_role_id`, `idx_profiles_division_id`.

#### 4. `services`
Division-scoped Logistics & Construction service catalog.
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `division_id` | `uuid` | No | — | **FK → `divisions(id)` ON DELETE RESTRICT** |
| `slug` | `text` | No | — | **UNIQUE (`division_id`, `slug`)** |
| `title` | `text` | No | — | Service heading |
| `category` | `text` | Yes | `null` | Filter grouping |
| `short_summary` | `text` | No | — | Card copy |
| `description` | `text` | Yes | `null` | Structured Markdown / sanitized rich text |
| `highlights` | `jsonb` | No | `'[]'::jsonb` | Key capability bullet objects |
| `faqs` | `jsonb` | No | `'[]'::jsonb` | Optional `[{q, a}]` |
| `cover_image_path` | `text` | Yes | `null` | Supabase Storage path |
| `cover_image_alt` | `text` | Yes | `null` | Mandatory when published (`CHECK`) |
| `seo_title` / `seo_description` | `text` | Yes | `null` | Metadata overrides |
| `is_featured` | `boolean` | No | `false` | Homepage/division highlight |
| `is_published` | `boolean` | No | `false` | Draft vs live |
| `sort_order` | `integer` | No | `0` | Deterministic ordering |
| `created_by` / `updated_by` | `uuid` | Yes | `null` | **FK → `profiles(id)` ON DELETE SET NULL** |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_services_div_pub_sort (division_id, is_published, sort_order)`, `idx_services_slug`.

#### 5. `assets_catalog` *(Unified Fleet & Construction Equipment)*
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `division_id` | `uuid` | No | — | **FK → `divisions(id)` ON DELETE RESTRICT** |
| `slug` | `text` | No | — | **UNIQUE (`division_id`, `slug`)** |
| `name` | `text` | No | — | Vehicle / equipment display name |
| `asset_category` | `text` | No | — | Grouping (`truck`, `trailer`, `excavator`, `crane`, etc.) |
| `ownership_type` | `text` | Yes | `null` | CHECK: `'owned' | 'leased' | 'partner' | null` (owner approval `GAP-LOG-002`) |
| `short_summary` | `text` | Yes | `null` | Card copy |
| `specifications` | `jsonb` | No | `'{}'::jsonb` | Flexible key-value specs (capacity, payload, power, dimensions) |
| `image_path` / `image_alt` | `text` | Yes | `null` | Primary visual + alt text |
| `quantity_display` | `text` | Yes | `null` | Optional public fleet count label (never invented) |
| `is_featured` / `is_published` | `boolean` | No | `false` | Visibility flags |
| `sort_order` | `integer` | No | `0` | Ordering |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_assets_div_cat_pub (division_id, asset_category, is_published, sort_order)`.

#### 6. `projects` *(Construction Portfolio — extensible to Logistics case studies)*
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `division_id` | `uuid` | No | — | **FK → `divisions(id)` ON DELETE RESTRICT** |
| `slug` | `text` | No | — | **UNIQUE (`division_id`, `slug`)** |
| `title` | `text` | No | — | Project title |
| `project_status` | `text` | No | `'completed'` | CHECK: `'completed' | 'ongoing' | 'upcoming'` |
| `sector` | `text` | Yes | `null` | E.g., infrastructure, commercial, industrial (`[TBD]`) |
| `location_label` | `text` | Yes | `null` | Generalized public location (NDA-safe) |
| `client_name` | `text` | Yes | `null` | Nullable if confidential/NDA |
| `short_summary` | `text` | No | — | Card copy |
| `case_study_body` | `text` | Yes | `null` | Detailed scope & execution narrative |
| `metrics` | `jsonb` | No | `'[]'::jsonb` | Optional verified stats `[{label, value}]` |
| `start_date` / `completion_date` | `date` | Yes | `null` | Optional timeline |
| `cover_image_path` / `cover_image_alt` | `text` | Yes | `null` | Cover media |
| `seo_title` / `seo_description` | `text` | Yes | `null` | SEO |
| `is_featured` / `is_published` | `boolean` | No | `false` | Visibility |
| `sort_order` | `integer` | No | `0` | Ordering |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_projects_div_status_pub (division_id, project_status, is_published, sort_order)`, `idx_projects_featured`.

#### 7. `project_media`
Ordered gallery items for project case studies.
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `project_id` | `uuid` | No | — | **FK → `projects(id)` ON DELETE CASCADE** |
| `media_type` | `text` | No | `'image'` | CHECK: `'image' | 'video'` |
| `storage_path` | `text` | No | — | Path inside `project-media` bucket |
| `poster_path` | `text` | Yes | `null` | Required if `media_type = 'video'` |
| `alt_text` | `text` | No | — | WCAG mandatory description |
| `caption` | `text` | Yes | `null` | Optional editorial caption |
| `sort_order` | `integer` | No | `0` | Gallery sequence |
| `created_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_project_media_project_sort (project_id, sort_order)`.

#### 8. `enquiries` *(Unified Lead Capture Across Both Divisions)*
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `reference_code` | `text` | No | — | **UNIQUE** (e.g., `NLC-LOG-20261227-A8F2`) |
| `division_id` | `uuid` | Yes | `null` | **FK → `divisions(id)` ON DELETE RESTRICT** (`null` = general corporate) |
| `service_id` | `uuid` | Yes | `null` | **FK → `services(id)` ON DELETE SET NULL** |
| `project_id` | `uuid` | Yes | `null` | **FK → `projects(id)` ON DELETE SET NULL** |
| `asset_id` | `uuid` | Yes | `null` | **FK → `assets_catalog(id)` ON DELETE SET NULL** |
| `enquiry_type` | `text` | No | — | CHECK enum (`contact`, `service_enquiry`, `shipment_enquiry`, `project_enquiry`, `consultation_request`, `quote_request`) |
| `status` | `text` | No | `'new'` | CHECK enum (`new`, `in_review`, `contacted`, `quoted`, `won`, `closed`, `archived`) |
| `full_name` | `text` | No | — | Submitter name |
| `company_name` | `text` | Yes | `null` | Organization |
| `email` | `text` | No | — | Validated email |
| `phone` | `text` | Yes | `null` | Phone / WhatsApp |
| `subject` | `text` | Yes | `null` | Brief summary |
| `message` | `text` | No | — | Main enquiry details |
| `metadata` | `jsonb` | No | `'{}'::jsonb` | Division-specific fields (e.g., origin/destination, preferred consultation slot) |
| `consent_privacy` | `boolean` | No | `false` | CHECK `consent_privacy = true` on submission |
| `source_page` | `text` | Yes | `null` | Referring route path |
| `idempotency_key` | `text` | Yes | `null` | **UNIQUE** (partial where NOT NULL) prevents duplicate submits |
| `assigned_to` | `uuid` | Yes | `null` | **FK → `profiles(id)` ON DELETE SET NULL** |
| `internal_notes` | `text` | Yes | `null` | Staff-only notes |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_enquiries_div_status_created (division_id, status, created_at DESC)`, `idx_enquiries_assigned_to`, `idx_enquiries_email`, `uq_enquiries_idempotency`.

#### 9. `enquiry_attachments`
Metadata for private uploaded documents (BOQs, packing lists, site drawings).
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `enquiry_id` | `uuid` | No | — | **FK → `enquiries(id)` ON DELETE CASCADE** |
| `bucket_name` | `text` | No | `'enquiry-attachments'` | Private bucket |
| `storage_path` | `text` | No | — | **UNIQUE**, randomized UUID path |
| `original_filename` | `text` | No | — | Sanitized display name |
| `mime_type` | `text` | No | — | Verified server-side |
| `file_size_bytes` | `bigint` | No | — | CHECK `> 0` and `<=` max limit (`[TBD]`) |
| `uploaded_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_enquiry_attachments_enquiry_id`.

#### 10. `quote_requests`
1:1 extension of `enquiries` for structured Logistics/Construction quoting workflows.
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `enquiry_id` | `uuid` | No | — | **UNIQUE**, **FK → `enquiries(id)` ON DELETE CASCADE** |
| `quote_reference` | `text` | Yes | `null` | **UNIQUE** (partial where NOT NULL) internal quote # |
| `requested_scope` | `jsonb` | No | `'{}'::jsonb` | Structured route/weight/dimensions or project area/timeline |
| `preferred_start_date` | `date` | Yes | `null` | Optional requested date |
| `budget_range` | `text` | Yes | `null` | Optional client-stated range |
| `quote_status` | `text` | No | `'requested'` | CHECK: `'requested' | 'preparing' | 'issued' | 'approved' | 'rejected' | 'expired'` |
| `quoted_amount_minor` | `bigint` | Yes | `null` | **Integer minor units** (e.g., paise/cents) — never `float`! |
| `currency_code` | `char(3)` | Yes | `null` | ISO-4217 (e.g., `'INR'`, `'USD'` — `[TBD]`) |
| `valid_until` | `timestamptz` | Yes | `null` | Quote expiry |
| `quote_document_path` | `text` | Yes | `null` | Optional internal PDF |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_quote_requests_status`.

#### 11. `enquiry_status_logs`
Append-only audit trail for every lead/status change.
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `enquiry_id` | `uuid` | No | — | **FK → `enquiries(id)` ON DELETE CASCADE** |
| `actor_id` | `uuid` | Yes | `null` | **FK → `profiles(id)` ON DELETE SET NULL** (`null` = system) |
| `from_status` | `text` | Yes | `null` | Previous status |
| `to_status` | `text` | No | — | New status |
| `note` | `text` | Yes | `null` | Transition reason/follow-up note |
| `created_at` | `timestamptz` | No | `now()` | Append-only |
- **Indexes:** `idx_enquiry_status_logs_enquiry (enquiry_id, created_at DESC)`.

#### 12. `payment_transactions` *(Future-Ready — Provider-Independent, Dormant)*
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `internal_reference` | `text` | No | — | **UNIQUE** (e.g., `NLC-PAY-...`) |
| `division_id` | `uuid` | No | — | **FK → `divisions(id)` ON DELETE RESTRICT** |
| `enquiry_id` | `uuid` | Yes | `null` | **FK → `enquiries(id)` ON DELETE RESTRICT** |
| `quote_request_id` | `uuid` | Yes | `null` | **FK → `quote_requests(id)` ON DELETE RESTRICT** |
| `provider_code` | `text` | No | `'tbd'` | Adapter key once chosen (never hardcoded) |
| `provider_payment_id` | `text` | Yes | `null` | **UNIQUE (`provider_code`, `provider_payment_id`)** partial |
| `provider_order_id` | `text` | Yes | `null` | External session/order reference |
| `amount_minor` | `bigint` | No | — | CHECK `> 0` (minor units; never floating-point) |
| `refunded_amount_minor` | `bigint` | No | `0` | CHECK `>= 0 AND <= amount_minor` |
| `currency_code` | `char(3)` | No | — | ISO-4217 (`[TBD]`) |
| `payment_purpose` | `text` | Yes | `null` | E.g., `'deposit'`, `'consultation_fee'`, `'invoice_settlement'` (`[TBD]`) |
| `status` | `text` | No | `'initiated'` | CHECK enum (`initiated`..`disputed`) |
| `payer_email` | `text` | No | — | Receipt reference |
| `payer_name` | `text` | Yes | `null` | — |
| `idempotency_key` | `text` | No | — | **UNIQUE** |
| `failure_code` / `failure_reason` | `text` | Yes | `null` | Sanitized failure info |
| `provider_metadata` | `jsonb` | No | `'{}'::jsonb` | Non-PCI metadata only (**NO card numbers/CVV!**) |
| `verified_at` | `timestamptz` | Yes | `null` | Authoritative server verification timestamp |
| `created_at` / `updated_at` | `timestamptz` | No | `now()` | — |
- **Indexes:** `idx_pay_tx_status_created (status, created_at DESC)`, `idx_pay_tx_division`, `idx_pay_tx_quote`.

#### 13. `payment_webhook_events` *(Future-Ready — Idempotency & Audit)*
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `provider_code` | `text` | No | — | Adapter key |
| `provider_event_id` | `text` | No | — | **UNIQUE (`provider_code`, `provider_event_id`)** — idempotency lock! |
| `event_type` | `text` | No | — | Raw external event name |
| `payment_transaction_id` | `uuid` | Yes | `null` | **FK → `payment_transactions(id)` ON DELETE SET NULL** |
| `signature_valid` | `boolean` | No | — | Must verify before processing |
| `processing_status` | `text` | No | `'received'` | CHECK: `'received' | 'processed' | 'ignored_duplicate' | 'failed'` |
| `payload` | `jsonb` | No | — | Raw webhook body (stripped of PII if policy requires) |
| `error_message` | `text` | Yes | `null` | Diagnostic |
| `received_at` / `processed_at` | `timestamptz` | Yes | `now()` / `null` | — |

#### 14. `payment_reconciliation_logs` *(Future-Ready)*
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | No | `gen_random_uuid()` | **PK** |
| `payment_transaction_id` | `uuid` | No | — | **FK → `payment_transactions(id)` ON DELETE RESTRICT** |
| `check_source` | `text` | No | — | `'scheduled_job' | 'manual_admin' | 'provider_settlement_report'` |
| `local_status` | `text` | No | — | Status in NLC DB |
| `provider_status` | `text` | No | — | Status reported by provider API |
| `is_matched` | `boolean` | No | — | Flag discrepancies |
| `notes` | `text` | Yes | `null` | Resolution comment |
| `checked_by` | `uuid` | Yes | `null` | **FK → `profiles(id)` ON DELETE SET NULL** |
| `checked_at` | `timestamptz` | No | `now()` | — |

#### 15. `site_settings`
Centralized public-safe corporate settings & feature flags.
| Column | Type | Nullable | Default | Constraints / Notes |
| :--- | :--- | :--- | :--- | :--- |
| `key` | `text` | No | — | **PK** (e.g., `'company.contact'`, `'flags.payments_enabled'`, `'seo.defaults'`) |
| `value` | `jsonb` | No | `'{}'::jsonb` | Structured config (**NEVER store secrets or API keys here!**) |
| `is_public` | `boolean` | No | `false` | Controls anon read visibility via RLS |
| `description` | `text` | Yes | `null` | Admin hint |
| `updated_by` | `uuid` | Yes | `null` | **FK → `profiles(id)` ON DELETE SET NULL** |
| `updated_at` | `timestamptz` | No | `now()` | — |

---

## 5. Supabase Implementation

### 5.1 Project Configuration & Environments
- Maintain **separate Supabase projects** for `development`, `staging`, and `production` (minimum: `staging` + `production`, plus local Docker Supabase CLI stack for dev).
- Track all schema objects strictly inside `supabase/migrations/<timestamp>_<name>.sql` — **no manual untracked edits in the production SQL Editor**.

### 5.2 Authentication & RBAC Architecture
- **Public Users:** Unauthenticated (`anon` role). No public sign-up (`enable_signup = false` in Supabase Auth config).
- **Internal Staff:** Invited solely by an admin via server-only `admin-invite-user` Edge Function (`auth.admin.inviteUserByEmail`).
- **Session Handling:** `@supabase/ssr` HTTP-only secure cookies refreshed inside Next.js middleware.
- **MFA:** Strongly recommended (TOTP) for `super_admin` and `admin` roles (`GAP-SEC-004`).
- **Non-Recursive RLS Helper Functions (`SECURITY DEFINER`, `SET search_path = public`):**
  - `public.current_user_role() RETURNS text` — returns active `roles.code` for `auth.uid()` if `profiles.is_active = true`.
  - `public.current_user_division() RETURNS uuid` — returns scoped `profiles.division_id`.
  - `public.is_admin() RETURNS boolean` — `current_user_role() IN ('super_admin', 'admin')`.
  - `public.can_access_division(target_division uuid) RETURNS boolean` — `true` if admin or `current_user_division() IS NULL` or `current_user_division() = target_division`.

### 5.3 Row Level Security (RLS) Policy Matrix
**Rule:** `ALTER TABLE <name> ENABLE ROW LEVEL SECURITY;` on **every single table** in `public` schema. Default-deny everything not explicitly allowed.

| Table | `anon` (Public) | `content_manager` | `sales_rep` | `admin` / `super_admin` | `service_role` (Edge Fn Only) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `roles` | Deny | Read | Read | Read | Full |
| `divisions` | Read (`is_active=true`) | Read | Read | Full | Full |
| `profiles` | Deny | Read own | Read own | Read all / Manage (`super_admin` manages roles) | Full |
| `services` | Read (`is_published=true`) | CRUD in assigned division | Read | Full | Full |
| `assets_catalog` | Read (`is_published=true`) | CRUD in assigned division | Read | Full | Full |
| `projects` | Read (`is_published=true`) | CRUD in assigned division | Read | Full | Full |
| `project_media` | Read (parent published) | CRUD in assigned division | Read | Full | Full |
| `enquiries` | **Deny direct** (insert via Edge Fn only!) | Deny | Read/Update in assigned division | Full | Full |
| `enquiry_attachments` | **Deny** | Deny | Read in assigned division | Full | Full |
| `quote_requests` | **Deny** | Deny | Read/Update in assigned division | Full | Full |
| `enquiry_status_logs` | **Deny** | Deny | Read/Insert in assigned division | Read/Insert all (no delete) | Full |
| `payment_transactions` | **Deny** | Deny | Deny (`finance_viewer` future read) | Read all (refunds via Edge Fn) | Full |
| `payment_webhook_events` | **Deny** | Deny | Deny | Read all | Full |
| `payment_reconciliation_logs` | **Deny** | Deny | Deny | Read/Insert all | Full |
| `site_settings` | Read (`is_public=true`) | Read | Read | Full (`is_public` & non-secret values) | Full |

> **Why deny `anon` direct `INSERT` on `enquiries`?** Routing public submissions through the `submit-enquiry` Edge Function lets us enforce anti-bot verification, rate limiting, server-side Zod checks, reference-code generation, idempotency, and notification queueing atomically—preventing spam directly against PostgREST.

### 5.4 Storage Buckets & Access Policies

| Bucket Name | Visibility | Purpose | Allowed MIME Types | Max File Size | Read Policy | Write Policy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `public-media` | **Public** | Hero videos (optimized), posters, service covers, fleet/equipment images, corporate brochures | `image/webp`, `image/avif`, `image/png`, `image/jpeg`, `video/webm`, `video/mp4`, `application/pdf` | Images `5 MB`, PDFs `15 MB`, Videos `15 MB` *(hero target ≤5 MB)* | Public CDN read | `content_manager` / `admin` only |
| `project-media` | **Public** | Construction project gallery images/videos | `image/webp`, `image/avif`, `image/jpeg`, `video/webm`, `video/mp4` | Images `5 MB`, Videos `15 MB` | Public CDN read | `content_manager` / `admin` (scoped) |
| `enquiry-attachments` | **Private** | Customer-uploaded BOQs, drawings, packing lists, RFQs | Allowlist `[TBD]`: `application/pdf`, `image/jpeg`, `image/png`, `.docx`/`.xlsx` | `10 MB` per file `[TBD]` | **Signed URLs only** (`sales_rep` / `admin` scoped) | Edge Function signed upload URL only |
| `invoices-receipts` | **Private** | Issued quotes, future payment receipts/invoices | `application/pdf` | `10 MB` | **Signed URLs only** (`admin` / owner token) | Edge Function / `admin` only |

### 5.5 Supabase Edge Functions Inventory
| Function Name | Status | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `create-upload-url` | `[PROPOSED]` MVP | Public (rate-limited + anti-bot) | Validates extension/MIME/size, generates randomized UUID key, returns signed upload URL for `enquiry-attachments`. |
| `submit-enquiry` | `[PROPOSED]` MVP | Public (rate-limited + anti-bot) | Validates payload (Zod), verifies idempotency, inserts `enquiries` (+ `quote_requests`, `enquiry_attachments`, `enquiry_status_logs`), generates `reference_code`, triggers async `notify-enquiry`. |
| `notify-enquiry` | `[PENDING APPROVAL]` P1 | Internal / Webhook secret | Sends formatted alerts to division sales desk & customer receipt via chosen email provider (`TBD`). |
| `admin-invite-user` | `[PROPOSED]` P1 | Admin JWT (`is_admin()`) | Invites staff securely via `auth.admin.inviteUserByEmail` and provisions `profiles` row. |
| `create-payment-intent` | `[CONFIRMED]` P2 (Dormant) | Server token / quote link | Checks `payments_enabled`, loads authoritative DB amount, calls `PaymentProviderAdapter.createPayment()`, creates `pending` tx. |
| `verify-payment` | `[CONFIRMED]` P2 (Dormant) | Server token / Admin JWT | Calls adapter status fetch, confirms authoritative transaction state. |
| `payment-webhook-handler` | `[CONFIRMED]` P2 (Dormant) | **Provider HMAC Signature** | Preserves raw body, verifies signature, enforces `provider_event_id` idempotency, logs event, updates tx atomically. |

### 5.6 Migrations, Backups & Environment Configuration
- **Migrations:** Generated via `supabase migration new`, tested locally with `supabase db reset`, verified with pgTAP tests in CI, applied to staging then production via GitHub Actions (`supabase db push`).
- **Backups:** Enable automated daily PostgreSQL backups (and Point-in-Time Recovery [PITR] on Pro/production tier if SLA warrants — `GAP-TEC-003`). Document periodic restore-drill verification.
- **Environment Variables Blueprint (Names & Scope ONLY — Zero Values):**

| Variable Name | Exposure Scope | Where Configured | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public (Client+Server) | Hosting Env | Canonical URL, sitemap, OG URLs. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (Client+Server) | Hosting Env | Supabase project API endpoint. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Client+Server) | Hosting Env | Public anon key strictly constrained by RLS. |
| `NEXT_PUBLIC_ANTIBOT_SITE_KEY` | Public (Client) | Hosting Env | Public anti-bot widget site key (`TBD`). |
| `SUPABASE_SERVICE_ROLE_KEY` | **SERVER / EDGE ONLY** | Supabase Secrets ONLY | Bypasses RLS — **NEVER prefix with `NEXT_PUBLIC_` or commit to Git!** |
| `ANTIBOT_SECRET_KEY` | **SERVER / EDGE ONLY** | Supabase Secrets | Server-side bot token verification. |
| `EMAIL_PROVIDER_API_KEY` | **SERVER / EDGE ONLY** | Supabase Secrets | Transactional email API (`TBD`). |
| `PAYMENT_PROVIDER_CODE` | **SERVER / EDGE ONLY** | Supabase Secrets | Active adapter selector (`tbd` / disabled in MVP). |
| `PAYMENT_PROVIDER_SECRET_KEY` | **SERVER / EDGE ONLY** | Supabase Secrets | Future provider secret key (`TBD`). |
| `PAYMENT_WEBHOOK_SECRET` | **SERVER / EDGE ONLY** | Supabase Secrets | Future HMAC signature verification secret (`TBD`). |
| `SENTRY_DSN` | Public/Server | Hosting Env | Optional error monitoring (`TBD`). |

---

## 6. API Architecture

### 6.1 Direct Supabase Client Operations (PostgREST + RLS)
| Operation | Access | Query Target | Auth | Notes |
| :--- | :--- | :--- | :--- | :--- |
| List published services | Client / RSC | `services` filtered by `division_id` | `anon` | RLS guarantees `is_published = true`. |
| Fetch service by slug | RSC | `services` (`division_id`, `slug`) | `anon` | Returns `404` if empty. |
| List published fleet/equipment | RSC / Client | `assets_catalog` filtered by `division_id`, `asset_category` | `anon` | Supports pagination. |
| List published projects | RSC / Client | `projects` filtered by `project_status`, `sector` | `anon` | Joins count/cover. |
| Fetch project + gallery | RSC | `projects` + `project_media` ordered by `sort_order` | `anon` | NDA-safe nullable `client_name`. |
| Public contact & flags | RSC | `site_settings` (`is_public = true`) | `anon` | Single source of truth. |
| Admin Enquiries CRUD | Client (`/admin`) | `enquiries`, `quote_requests`, `enquiry_status_logs` | Staff JWT | Scoped by RBAC + division RLS. |
| Admin Content CRUD | Client (`/admin`) | `services`, `projects`, `project_media`, `assets_catalog` | Staff JWT | Scoped by `content_manager` / `admin`. |
| Signed Download URL (Admin) | Client (`/admin`) | `storage.from('enquiry-attachments').createSignedUrl(path, 300)` | Staff JWT | 5-minute TTL signed link. |

### 6.2 Custom Supabase Edge Function Endpoints
Base URL: `https://<project-ref>.supabase.co/functions/v1`

#### `POST /create-upload-url`
- **Auth:** Public + rate-limit + anti-bot token (or bound draft token).
- **Request:** `{ "filename": "boq.pdf", "mimeType": "application/pdf", "sizeBytes": 248120, "division": "construction", "antiBotToken": "..." }`
- **Validation:** Extension allowlist, exact MIME match, `sizeBytes <= MAX_BYTES`, sanitize filename.
- **Response (`200`):** `{ "uploadUrl": "<signed-url>", "storagePath": "construction/2026-12/<uuid>.pdf", "expiresInSeconds": 300 }`

#### `POST /submit-enquiry`
- **Auth:** Public + rate-limit + anti-bot verification.
- **Headers:** `Idempotency-Key: <uuid>` (required to prevent duplicate rows on network retry).
- **Request:**
```json
{
  "division": "logistics",
  "enquiryType": "quote_request",
  "serviceId": "uuid-or-null",
  "projectId": "uuid-or-null",
  "assetId": "uuid-or-null",
  "fullName": "Jane Doe",
  "companyName": "Acme Exports",
  "email": "jane@example.com",
  "phone": "+00-0000000000",
  "subject": "Freight Quote Request",
  "message": "Scope details...",
  "metadata": { "origin": "...", "destination": "...", "cargoType": "..." },
  "quoteScope": { "preferredStartDate": "2027-01-15", "budgetRange": null },
  "attachments": [
    { "storagePath": "logistics/2026-12/<uuid>.pdf", "originalFilename": "packing-list.pdf", "mimeType": "application/pdf", "fileSizeBytes": 120400 }
  ],
  "consentPrivacy": true,
  "sourcePage": "/logistics/quote",
  "antiBotToken": "..."
}
```
- **Response (`201 Created`):** `{ "ok": true, "data": { "referenceCode": "NLC-LOG-20261227-A8F2", "submittedAt": "2026-12-27T16:30:00Z" } }`
- **Errors:** `400` validation error (field map), `403` bot check failed, `409` duplicate idempotency key mismatch, `429` rate limited, `500` unexpected internal failure (generic message).

#### `POST /admin-invite-user`
- **Auth:** `Authorization: Bearer <jwt>` (verified `is_admin()`).
- **Request:** `{ "email": "rep@example.com", "fullName": "...", "roleCode": "sales_rep", "divisionSlug": "logistics" }`
- **Response (`201`):** `{ "ok": true, "data": { "userId": "uuid", "status": "invited" } }`

#### Future Dormant Payment Endpoints (`503 Feature Disabled` while `payments_enabled = false`)
- `POST /create-payment-intent` → Request `{ "quoteRequestId": "uuid", "paymentToken": "..." }` → Response `{ "internalReference": "NLC-PAY-...", "checkoutUrl": "https://...", "status": "pending" }`
- `GET /verify-payment?ref=NLC-PAY-...` → Response `{ "internalReference": "...", "status": "succeeded", "amountMinor": 0, "currencyCode": "TBD", "verifiedAt": "..." }`
- `POST /payment-webhook-handler` → Verifies raw-body signature header from configured provider; returns `200 { "received": true }` idempotently.

### 6.3 Standard Error Response Envelope
```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please review the highlighted fields.",
    "fields": { "email": ["Enter a valid email address."] },
    "requestId": "req_01J..."
  }
}
```

---

## 7. Payment-Ready Architecture (Provider-Independent)

> [!NOTE]
> **No payment provider is chosen.** Razorpay, Stripe, PayPal, and all others are strictly `[TBD]`. The contract below isolates NLC so **any** gateway can be attached later in Phase 11 without touching frontend journeys, database schemas, or enquiry workflows.

### 7.1 Payment Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> initiated: Server creates tx intent
    initiated --> pending: Provider checkout/session created
    initiated --> failed: Adapter creation error
    pending --> authorized: Provider authorized (manual capture)
    pending --> succeeded: Auto-capture / instant confirm
    pending --> failed: Card/UPI/bank declined
    pending --> cancelled: User closed / session expired
    authorized --> captured: Server captures funds
    authorized --> cancelled: Auth voided/expired
    captured --> succeeded: Settlement confirmed
    succeeded --> partially_refunded: Partial refund settled
    succeeded --> refunded: Full refund settled
    succeeded --> disputed: Chargeback opened
    partially_refunded --> refunded: Remaining balance refunded
    failed --> [*]
    cancelled --> [*]
    refunded --> [*]
```

### 7.2 Abstract Provider Interface (`src/lib/payments/types.ts` & `_shared/payments/`)

```ts
export type CanonicalPaymentStatus =
  | 'initiated'
  | 'pending'
  | 'authorized'
  | 'captured'
  | 'succeeded'
  | 'failed'
  | 'cancelled'
  | 'partially_refunded'
  | 'refunded'
  | 'disputed';

export interface CreatePaymentInput {
  internalReference: string;
  amountMinor: number;         // Strictly integer minor units, fetched from DB
  currencyCode: string;        // ISO-4217 (TBD)
  payerEmail: string;
  payerName?: string;
  description: string;
  returnUrl: string;
  cancelUrl: string;
  idempotencyKey: string;
  metadata: Record<string, string>;
}

export interface CreatePaymentResult {
  providerPaymentId: string;
  providerOrderId?: string;
  checkoutUrl?: string;        // Hosted checkout preferred (PCI SAQ A)
  clientToken?: string;        // Optional SDK token if selected later
  status: CanonicalPaymentStatus;
}

export interface ParsedWebhookEvent {
  providerEventId: string;
  eventType: string;
  providerPaymentId?: string;
  mappedStatus?: CanonicalPaymentStatus;
  rawPayload: Record<string, unknown>;
}

export interface PaymentProviderAdapter {
  readonly providerCode: string;
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  fetchPaymentStatus(providerPaymentId: string): Promise<CanonicalPaymentStatus>;
  verifyAndParseWebhook(rawBody: string, headers: Headers): Promise<ParsedWebhookEvent>;
  refundPayment?(providerPaymentId: string, amountMinor: number, reason: string, idempotencyKey: string): Promise<{ providerRefundId: string; status: CanonicalPaymentStatus }>;
}
```

### 7.3 Key Guarantees & Extension Checklist
1. **Zero Client Trust:** Prices/amounts are **never** accepted from browser payloads; Edge Function reads `quote_requests.quoted_amount_minor` directly from PostgreSQL.
2. **Idempotency Everywhere:** Both `payment_transactions.idempotency_key` and `payment_webhook_events (provider_code, provider_event_id)` carry unique DB constraints.
3. **Raw-Body Signature Verification:** Webhook Edge Function reads `await req.text()` before JSON parsing and validates provider HMAC signature with constant-time comparison + replay timestamp check.
4. **Failure & Retry Handling:** Transient adapter errors leave tx recoverable; failed webhooks return `500` so provider retries automatically while recording error details.
5. **Reconciliation:** Scheduled job (Edge Function cron or GitHub Actions) fetches `pending` / `authorized` transactions older than threshold `X`, compares with `adapter.fetchPaymentStatus()`, and writes results into `payment_reconciliation_logs`.
6. **PCI-DSS Scope Minimization:** Prefer **hosted checkout redirect** (`checkoutUrl`) so raw card numbers, CVVs, or bank credentials **never touch NLC servers or browser storage**.
7. **How to Connect a Future Provider (Zero Core Redesign):**
   - Implement `src/supabase/functions/_shared/payments/adapters/<provider>.ts` conforming to `PaymentProviderAdapter`.
   - Register it in `getPaymentAdapter(process.env.PAYMENT_PROVIDER_CODE)`.
   - Add provider secrets to Supabase Secrets vault.
   - Configure webhook endpoint URL in provider dashboard.
   - Flip `site_settings['flags.payments_enabled'] = true` after sandbox & reconciliation UAT.

---

## 8. Animation Architecture

### 8.1 Controlled 7-Library Responsibility Matrix
**Core Rule:** One library owns each responsibility. **Never** animate the same DOM property with two libraries simultaneously. Never load 3D or Lottie bundles globally.

| Library | Decision | Assigned Responsibility | Explicit Exclusions (Do NOT Use For) | Bundle / Loading Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Native CSS (Transitions & `@keyframes`)** | **Adopt (MVP Core)** | Micro-hovers, button sheens, focus rings, link underlines, simple fade/slide, skeleton shimmer, sticky header opacity | Complex scroll-pinned timelines or physics springs | Zero JS overhead (always available) |
| **Lenis** | **Adopt (MVP — Public Only)** | Unified smooth inertial wheel scrolling on desktop public pages (`/(public)` layout) | **Excluded** from `/admin`, modals, inner scrollable drawers, & `prefers-reduced-motion` | Loaded in public shell only; synced to GSAP ticker |
| **Motion (`framer-motion` / `motion`)** | **Adopt (MVP — UI & Component State)** | Component mount/exit (`AnimatePresence`), layout animations, division switcher pill, mobile drawer, modals/lightboxes, tactile button taps, subtle page transitions | Scroll-scrubbed multi-element hero choreography (use GSAP) | Tree-shaken (`LazyMotion` + `domAnimation` features) |
| **GSAP + ScrollTrigger** | **Adopt (MVP — Selective Choreography)** | Complex scroll-triggered reveals, parallax depth bands, pinned storytelling sections, hero entrance timeline, text/mask reveals | Simple hover states, modal/drawer enter-exit, React state transitions | Dynamically loaded per scroll-choreographed section; cleaned up via `useGSAP()` / `gsap.context()` |
| **Three.js** | **Deferred / Conditional (Phase 2+)** | Raw low-level WebGL only if a bespoke shader background is explicitly approved | General UI animation, standard parallax, icons | **Never bundled globally.** Only dynamic-imported inside approved canvas |
| **React Three Fiber (R3F)** | **Deferred / Conditional (Phase 2+)** | Only if a specific 3D emblem/route-globe/structural wireframe hero accent is approved in Phase 2 | Full-site 3D scenes, mobile-critical pages, forms, `/admin` | `next/dynamic(..., { ssr: false })` + IntersectionObserver + static WebP fallback |
| **Lottie (`lottie-web` / `dotlottie`)** | **Conditional (Phase 2+)** | Lightweight vector micro-illustrations (e.g., animated loading emblem, empty-state/success check, industrial process diagram) | Full-screen video replacements (use WebM/MP4!) or basic icons (use Lucide SVG) | Lazy-loaded JSON/dotLottie; capped `≤ 100 KB` per animation |

### 8.2 Magnetic Cursor Effects Policy
- Custom subtle magnetic CTA pull (via Motion spring or GSAP `quickTo`) allowed **only on desktop pointer devices** (`@media (hover: hover) and (pointer: fine)`).
- Completely disabled on touch screens and when `prefers-reduced-motion: reduce` is active.
- Never replace the native OS cursor globally or hinder text selection / clickable targets.

### 8.3 Lifecycle, Cleanup & Performance Guardrails
- **Lenis + GSAP Sync:** Drive `lenis.raf(time * 1000)` inside `gsap.ticker.add(...)`, wire `lenis.on('scroll', ScrollTrigger.update)`, and destroy/remove listener on unmount to prevent memory leaks across client-side navigations.
- **GPU Compositing Only:** Restrict animated properties strictly to `transform`, `opacity`, and `clip-path`. Avoid animating `width`, `height`, `top`, `left`, `margin`, or `filter: blur()` continuously.
- **Performance Budgets:**
  - Framer Motion `LazyMotion` subset: `≤ ~25–30 KB` gzipped.
  - GSAP + ScrollTrigger (only on pages that use it): `≤ ~45 KB` gzipped.
  - Conditional R3F/Three.js chunk (if ever approved): lazy chunk only, never blocking LCP/TTI; hard target 60fps desktop, static fallback below low-tier GPU / `Save-Data`.
- **Loading Transitions:** Preloader/brand intro curtain (if desired) capped at `≤ 900ms`, plays **once per session** (`sessionStorage`), never hides SSR HTML from crawlers or causes LCP penalty!
- **Accessibility (`prefers-reduced-motion`):** Wrap app in `<MotionConfig reducedMotion="user">`; check `window.matchMedia('(prefers-reduced-motion: reduce)')` before initializing Lenis, GSAP ScrollTrigger scrubs, Lottie autoplay, R3F loops, or hero `<video autoplay>`.

---

## 9. Security Architecture

| Security Domain | Technical Requirement & Control |
| :--- | :--- |
| **Authentication** | Supabase Auth with HTTP-only, `Secure`, `SameSite=Lax` SSR cookies; zero public self-registration; optional TOTP MFA for admins; strict session timeout/rotation. |
| **Authorization & RLS** | Default-deny RLS on all 15 tables; RBAC enforced server-side via `SECURITY DEFINER` helpers; division scoping for `sales_rep` & `content_manager`; **never** rely solely on frontend route hiding. |
| **Input Validation** | Shared Zod schemas run client-side (UX) + Edge Function (authority) + Postgres `CHECK` constraints (final floor). |
| **XSS Protection** | React auto-escaping; if rich-text/Markdown rendering is enabled for projects/services, sanitize with DOMPurify/rehype-sanitize; strict **Content-Security-Policy (CSP)** header configured in Next.js/host. |
| **CSRF Considerations** | SSR cookie mutations protected via `SameSite=Lax` + Origin header verification; Edge Functions use explicit CORS allowlist restricted to NLC domains + `Authorization` / anti-bot tokens. |
| **Rate Limiting & Anti-Bot** | Sliding-window / IP rate limiting on `submit-enquiry`, `create-upload-url`, and future `/logistics/track` + payment endpoints; server-verified Turnstile/hCaptcha token (`GAP-TEC-005`). |
| **Secure File Uploads** | Private bucket (`enquiry-attachments`), allowlisted extensions + magic-byte MIME verification, max file size, randomized UUID object keys (prevents path traversal & filename overwrite), short-TTL signed URLs only for authorized staff. |
| **Security Headers** | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY` (or CSP `frame-ancestors 'none'`), minimal `Permissions-Policy`. |
| **Secret Management** | Zero secrets committed to Git; `.env.local` in `.gitignore`; GitHub secret scanning & push protection enabled; `SUPABASE_SERVICE_ROLE_KEY` restricted strictly to Supabase Edge Function Secrets. |
| **Webhook Verification** | Raw-body HMAC signature verification, timestamp replay tolerance, unique `provider_event_id` deduplication. |
| **Audit Logging** | Immutable `enquiry_status_logs`, `payment_webhook_events`, and `payment_reconciliation_logs`; consider admin audit table for sensitive RBAC changes in Phase 2. |
| **Data Retention & Privacy** | Minimize collected PII; publish approved Privacy Policy; define automated/manual deletion schedule for archived enquiries & attachments pending applicable privacy jurisdiction (`GAP-SEC-001`, `GAP-SEC-002`). |

---

## 10. Deployment Architecture

### 10.1 Three-Layer Infrastructure Separation
1. **GitHub (Code & Automation):** Hosts source code, SQL migrations, documentation, PR reviews, and **GitHub Actions** CI/CD runners. *(GitHub Pages is NOT used for the production SSR application.)*
2. **Frontend Application Hosting (`Vercel` recommended / `Cloudflare Pages` alternative — `GAP-TEC-002`):** Builds and serves the Next.js App Router application, edge CDN, image optimization, preview deployments per PR, and custom domain TLS.
3. **Supabase Cloud (Data & Server Platform):** Hosts managed PostgreSQL, Auth, Storage, Edge Functions, and Secrets separately for Staging and Production.

### 10.2 Branching & Environment Matrix

| Environment | Git Branch | Frontend Host Target | Supabase Project | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Local Dev** | `feature/*` | `localhost:3000` | Local Supabase CLI (Docker) | Active engineering & pgTAP tests |
| **PR Preview** | PR from `feature/*` | Ephemeral Preview URL | Staging Supabase (read/test) | Design & QA review before merge |
| **Staging** | `staging` (or `develop`) | `staging.<nlc-domain>` | `nlc-staging` project | Full UAT, migration rehearsal, Lighthouse CI |
| **Production** | `main` (protected) | `<nlc-domain>` | `nlc-prod` project | Live public & admin platform |

### 10.3 GitHub Actions CI/CD Blueprint (`.github/workflows/ci.yml`)

```yaml
name: NLC CI Pipeline
on:
  pull_request:
    branches: [staging, main]
  push:
    branches: [staging, main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test:unit
      - run: npm run build
        env:
          NEXT_PUBLIC_SITE_URL: ${{ vars.NEXT_PUBLIC_SITE_URL }}
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.STAGING_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.STAGING_SUPABASE_ANON_KEY }}
```

- **Separate DB Pipeline (`db-migrate.yml`):** Runs `supabase db push` + `supabase functions deploy` targeting `nlc-staging` on merge to `staging`, and **requires GitHub Environment manual approval gate** before promoting migrations to `nlc-prod` on merge to `main`.
- **Rollback Strategy:**
  - **Frontend:** Instant 1-click rollback to previous immutable deployment inside Vercel/Cloudflare Pages.
  - **Database:** Follow **expand-and-contract** backward-compatible migrations (never drop a column in the same release that removes code references); maintain daily backups / PITR for catastrophic recovery.
- **Monitoring & Alerting:** Error tracking (e.g., Sentry `[TBD]`), uptime probes on `/`, `/logistics`, `/construction`, and Edge Function health, Supabase DB CPU/disk/quota alerts, and Core Web Vitals tracking.

---

## 11. Testing Strategy

### 11.1 Test Layers & Tooling

| Test Layer | Tooling (Proposed) | Scope & Objective |
| :--- | :--- | :--- |
| **Unit Testing** | Vitest | Zod schemas, reference-code generators, status transitions, `PaymentProviderAdapter` mocks, utilities. |
| **Integration Testing** | Vitest + MSW / Local Supabase | Form submission wiring, Supabase query helpers, Edge Function handlers. |
| **API Testing** | Automated HTTP / Deno test | Edge Function request validation, `400/403/409/429` responses, CORS, idempotency replay. |
| **Database & Migration Testing** | Supabase CLI (`db reset`) | Clean migration up from zero, constraints, triggers, seed integrity. |
| **RLS Isolation Testing** | **pgTAP** (`supabase test db`) | Verify `anon` cannot read `enquiries`/`payments`, `sales_rep` cannot cross divisions, `content_manager` cannot mutate roles or leads, inactive profiles denied. |
| **UI & Component Testing** | React Testing Library / Storybook (opt.) | Accessible labels, keyboard nav, error states, empty states, loading skeletons. |
| **Responsive Testing** | Playwright viewport matrix | `360×800`, `768×1024`, `1024×768`, `1440×900`, `1920×1080` — zero horizontal overflow, legible text. |
| **Cross-Browser Testing** | Playwright | Chromium, Firefox, WebKit (Safari), mobile emulation. |
| **Performance Testing** | Lighthouse CI | LCP `≤ 2.5s`, CLS `≤ 0.1`, INP `≤ 200ms`, JS bundle ceiling checks. |
| **Security Testing** | `npm audit`, Gitleaks, header check, OWASP checklist | Secret scanning, upload extension/MIME bypass tests, XSS payloads in forms, signed URL expiry. |
| **End-to-End (E2E) Testing** | Playwright | Critical journeys end-to-end against staging/local stack. |

### 11.2 Critical Workflow Acceptance Matrix

| Workflow | Linked PRD IDs | Automated Acceptance Assertion |
| :--- | :--- | :--- |
| Gateway → Logistics / Construction | `FR-GLB-001`, `FR-GLB-002` | Navigating from `/` switches active `data-division`, hero content, nav items, and accent tokens with zero console errors. |
| Logistics Enquiry + Attachment | `FR-LOG-005`, `FR-SHR-001`–`003` | Uploads valid PDF to private bucket, rejects invalid `.exe`, persists enquiry + attachment, returns unique `reference_code`, duplicate `Idempotency-Key` creates no second row. |
| Construction Project Filter & Gallery | `FR-CON-004`, `FR-CON-005` | Filtering `ongoing` vs `completed` updates URL params and cards; gallery lightbox supports `ArrowRight`/`Escape`. |
| Admin RBAC & Division Isolation | `FR-ADM-001`–`003` | Logistics `sales_rep` sees only Logistics enquiries; direct URL attempt to Construction enquiry fails via RLS; status update creates `enquiry_status_logs` row. |
| Reduced Motion & A11y | `NFR-A11Y-001` | With `reducedMotion: 'reduce'`, hero video does not autoplay, Lenis/GSAP scrubs bypassed, zero critical axe-core violations. |
| Dormant Payment Safety | `FR-PAY-001`, `FR-PAY-004` | Calling payment Edge Functions while `payments_enabled = false` returns safe `503`; tampered webhook signature returns `401`/`400`. |

---

## 12. Development Roadmap (Phases 1–11)

> *Per strict project guardrails, **no fabricated calendar dates or effort estimates** are listed because team size, capacity, and content readiness are `[TBD]`.*

| Phase | Name | Key Deliverables | Dependencies | Core Technical Tasks | Acceptance Criteria | Primary Risks | Completion Condition |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Project Foundation & Architecture** | Git repo, Next.js scaffold, TS/ESLint/Tailwind, `.env.example`, CI pipeline, local Supabase CLI config | Sign-off on `GAP-TEC-001`, `GAP-TEC-002`, `GAP-TEC-004` | Initialize Git; scaffold folder tree; configure strict TS, CI workflow, Supabase CLI, security headers | `npm run build` & CI pass; branch protection active | Premature tech churn if hosting/framework undecided | Clean scaffold merged to `staging` with passing CI |
| **2** | **Brand Identity & UI/UX System** | Vector SVG logo suite, design tokens, typography setup, Figma/UI kit, transcoded & metadata-stripped media | `GAP-BRD-001`–`004`, `GAP-BIZ-001` | Commission SVG emblem; transcode MP4/WebM + strip GPS metadata; implement tokens & `components/ui/` | WCAG AA contrast verified; hero videos `≤5 MB` with posters; licensed assets confirmed | Unlicensed stock footage or raw 40 MB video delay | Approved brand tokens & primitive library verified |
| **3** | **Homepage & Shared Components** | `/`, `/about`, `/contact`, `/legal/*`, global header/switcher/footer, error boundaries | Phase 2 | Build dual-division gateway, responsive nav drawer, shared contact form shell, `sitemap.ts` / `robots.ts` | Seamless `/` → division routing; responsive `360px`–`1920px`; accessible keyboard nav | Over-engineered hero animations hurting LCP | Public shell reviewed and passes Lighthouse baseline |
| **4** | **Logistics Division** | `/logistics`, `/services`, `/services/[slug]`, `/fleet`, `/enquire`, `/quote` | Phase 3, `GAP-LOG-001`, `GAP-LOG-002`, `GAP-LOG-004` | Build Logistics theme scope, catalog pages, unified asset cards, Logistics form metadata & Zod schemas | Distinct Steel Blue & Gold identity; all P0 Logistics routes functional (mock/seeded until Phase 6) | Missing real fleet specs or service list | Full Logistics UX walkthrough approved |
| **5** | **Construction Division** | `/construction`, `/services`, `/projects`, `/projects/[slug]`, `/equipment`, `/enquire`, `/quote` | Phase 3, `GAP-CON-001`–`003`, `GAP-CON-005` | Build Construction theme scope, project filters, lightbox gallery, shared equipment view, consultation/RFP forms | Distinct Amber/Obsidian identity; portfolio filter synced with URL; NDA-safe fields supported | Lack of real project photos/approvals | Full Construction UX walkthrough approved |
| **6** | **Supabase Integration** | Migrations, 15 tables, RLS, Storage buckets, Edge Functions (`create-upload-url`, `submit-enquiry`, `notify-enquiry`) | Phase 4, Phase 5, `GAP-TEC-003`, `GAP-TEC-005`, `GAP-TEC-006` | Author SQL migrations, seed divisions/roles, deploy Storage & Edge Functions, wire public pages & forms, generate TS types | End-to-end DB read/write works; private attachments accessible only via signed URL; pgTAP RLS tests pass | RLS misconfiguration or leaked keys | Public platform live against `nlc-staging` |
| **7** | **Admin & Enquiry Management** | `/admin` login, dashboard, enquiry inbox, status audit log, quotes, services/projects/assets CRUD, media library | Phase 6, `GAP-FUN-001`, `GAP-FUN-005` | Build auth SSR guard, RBAC UI, TanStack Query inbox, CRUD editors, signed attachment viewer, staff invite fn | Staff roles strictly isolated by division; content edits reflect cleanly on public site | Scope creep toward full ERP/CRM | Internal UAT completed by Admin/Sales personas |
| **8** | **Animation Optimization** | Tuned Lenis + Motion + selective GSAP choreography, mobile fallbacks, reduced-motion audit | Phases 3–5 & 7 | Implement scroll reveals, sync Lenis+GSAP ticker with cleanup, verify dynamic chunks, optional Phase 2 Lottie/R3F | Smooth 60fps desktop; static fallback on reduced-motion; JS bundle within budget | Library overlap, memory leaks, scroll jank | Web Vitals pass on throttled mobile emulation |
| **9** | **Testing & Security** | Full automated test suite (Vitest, pgTAP, Playwright, Lighthouse CI), security hardening & UAT | Phases 6–8, `GAP-SEC-001`–`005` | Execute OWASP checklist, CSP tightening, upload bypass tests, rate-limit verification, cross-browser QA, accessibility audit | Zero critical/high security or axe issues; all critical workflow tests green | Late privacy/legal copy blockers | Formal QA & security sign-off |
| **10** | **Deployment & Production Launch** | `nlc-prod` DB setup, DNS/TLS, GitHub prod approval gate, monitoring/alerts, launch runbook & handover | Phase 9, `GAP-TEC-004`, business approval of real content | Promote migrations, upload approved media, configure backups/alerts, smoke test live domain, verify `robots.txt` | All live routes return `200`, SSL valid, real enquiries deliver, zero staging URLs leaked | DNS propagation or missing prod env vars | Post-launch monitoring healthy; handover signed |
| **11** | **Future Payment Integration** | Provider adapter implementation, hosted checkout flow, webhook handler, reconciliation & admin ledger | Phase 10, `GAP-PAY-001`–`006` | Implement selected provider adapter, sandbox testing, webhook signature/idempotency UAT, enable feature flag | End-to-end test payment, failure, webhook replay, refund & reconciliation pass | Provider API changes, tax/invoicing gaps, PCI mistakes | Controlled rollout enabled via `payments_enabled = true` |

---

## 13. Technical & Delivery Risk Analysis

| Risk ID | Category | Risk Description | Severity | Probability | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `RSK-01` | Media / Legal | Raw video assets (`42926-434300944.mp4`, `download.mp4`) may be unlicensed stock/AI assets; drone video embeds Vietnam GPS metadata. | **High** | High | Legal takedown, copyright liability, brand inconsistency | Do not publish until licensing proven; replace with original NLC media or verified licensed footage; strip metadata via FFmpeg. |
| `RSK-02` | Performance | Serving raw `40.66 MiB / 20.86 Mbps` MP4 destroys LCP, burns mobile bandwidth, and stalls hero rendering. | **Critical** | High | Poor UX, SEO penalty, high bounce rate | Enforce WebM+MP4 transcoding (`≤5 MB`), `faststart`, poster WebP, and `Save-Data` / reduced-motion static fallback. |
| `RSK-03` | Security | Over-permissive RLS policy or accidental `SUPABASE_SERVICE_ROLE_KEY` exposure compromises all customer enquiries/attachments. | **Critical** | Low–Med | Data breach, compliance violation | Default-deny RLS, automated pgTAP isolation tests, secret scanning, code review gate checking `NEXT_PUBLIC_` usage. |
| `RSK-04` | Animation | Overlapping GSAP/Motion/Lenis/R3F causes scroll jank, memory leaks, hydration errors, or inaccessible content. | **Medium** | Medium | Sluggish UI, high mobile CPU drain, poor INP | Enforce §8 responsibility matrix, `useGSAP()` cleanup, `LazyMotion`, dynamic imports, `prefers-reduced-motion` guardrails. |
| `RSK-05` | Business Scope | Undefined services, projects, legal identity, and quote fields block Phase 4/5/6 schema & content freeze. | **High** | High | Rework, delayed launch, placeholder leakage | Track & close all blockers in [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md) prior to Phase 4 start. |
| `RSK-06` | SEO | Client-only rendering or unoptimized duplicate titles/slugs weaken organic rankings for Logistics & Construction. | **Medium** | Low | Reduced inbound discovery | Next.js App Router SSG/ISR, unique metadata, `sitemap.ts`, JSON-LD `Organization` schema, canonical URLs. |
| `RSK-07` | Security / Abuse | Public enquiry/upload forms spammed by bots, filling Storage/DB and burning email quotas. | **High** | Medium | Operational noise, unexpected cloud bills | Route all submits through Edge Function with anti-bot token, rate limiting, MIME/size checks, and honeypot. |
| `RSK-08` | Deployment | Manual DB schema edits drift staging vs. production, causing failed deploys or data loss. | **High** | Medium | Outage during release | Strict `supabase/migrations/` source of truth + manual approval gate + expand-and-contract migrations + daily backups. |
| `RSK-09` | Payments (Future) | Prematurely coupling UI/DB to one gateway or trusting client-side success redirects/amounts. | **High** | Medium | Financial loss, fraud, expensive rewrite | Enforce §7 `PaymentProviderAdapter`, integer minor units, DB-sourced amounts, HMAC webhooks, and idempotency keys. |
| `RSK-10` | Third-Party Vendor | Outage or pricing change in email, anti-bot, hosting, or future payment provider. | **Low–Med** | Low | Delayed notifications or checkout downtime | Decouple email/payments behind small adapter interfaces; keep enquiry DB commit independent from notification delivery. |

---

## 14. Glossary & Cross-References

- **ADR:** Architecture Decision Record — short note documenting major technical choices.
- **CSP:** Content Security Policy — HTTP header mitigating XSS and unauthorized script loads.
- **ISR:** Incremental Static Regeneration — Next.js pattern combining static speed with timed/on-demand updates.
- **Minor Units:** Smallest indivisible currency integer (e.g., cents/paise) avoiding IEEE-754 floating-point rounding bugs.
- **pgTAP:** PostgreSQL unit-testing framework used by Supabase CLI to assert RLS policies programmatically.
- **PITR:** Point-in-Time Recovery — continuous WAL-based database restoration.
- **SAQ A:** PCI-DSS Self-Assessment Questionnaire for merchants redirecting cardholders to hosted provider checkouts.
- **Companion Docs:** [NLC_PRD.md](file:///f:/NLC/NLC_PRD.md) · [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md)

*End of Document — NLC_TRD.md v1.0.0*
