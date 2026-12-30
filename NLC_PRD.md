# NLC — Product Requirements Document (PRD)

| Field | Value |
| :--- | :--- |
| **Document ID** | `NLC-PRD-001` |
| **Document Title** | NLC Unified Corporate & Business Platform — Product Requirements Document |
| **Version** | `1.0.0` |
| **Status** | Draft — Pending Business Owner Approval |
| **Created / Audited Date** | 2026-12-27 |
| **Workspace Inspected** | `f:\NLC` (Greenfield — media assets only; see Appendix A) |
| **Companion Documents** | [NLC_TRD.md](file:///f:/NLC/NLC_TRD.md) · [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md) |
| **Confidentiality** | Internal — Project Stakeholders & Engineering Team |

> [!IMPORTANT]
> **Basis of Documentation & Non-Fabrication Notice**
> A full workspace inspection on **2026-12-27** confirmed that `f:\NLC` currently contains **no application source code, no database schema, no backend configuration, and no Git repository**. Only three raw media files exist under `f:\NLC\Resources\`. Accordingly, **zero features are currently implemented**. No company services, project names, client references, fleet counts, prices, or legal registrations have been fabricated. All items requiring business confirmation are explicitly tagged and tracked in [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md).

### Requirement Status Legend

| Tag | Meaning |
| :--- | :--- |
| `[CONFIRMED]` | Explicitly established as a project constraint or architectural directive in the project brief. |
| `[EVIDENCED]` | Directly observed in an existing workspace asset (e.g., brand emblem PNG or video files); still requires legal/owner confirmation before public release. |
| `[PROPOSED]` | Recommended capability or design decision proposed by architecture analysis; not yet formally approved. |
| `[PENDING APPROVAL]` | Potential feature or business decision requiring explicit sign-off from the NLC business owner before implementation begins. |
| `[TBD]` | Value, provider, metric, or rule intentionally left open pending business/technical selection. |
| `[OUT OF SCOPE]` | Explicitly excluded from initial release scope. |

---

## Table of Contents

1. [Product Introduction](#1-product-introduction)
2. [Business Architecture](#2-business-architecture)
3. [User Personas](#3-user-personas)
4. [Functional Requirements](#4-functional-requirements)
5. [User Journeys](#5-user-journeys)
6. [UI/UX Requirements](#6-uiux-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Scope Management](#8-scope-management)
9. [Assumptions & Unresolved Questions](#9-assumptions--unresolved-questions)
10. [Glossary](#10-glossary)
11. [Appendix A: Existing Project Asset Audit Summary](#11-appendix-a-existing-project-asset-audit-summary)

---

## 1. Product Introduction

### 1.1 Product Overview
**NLC** is a unified, enterprise-grade corporate website and digital business platform representing **two distinct operational divisions** under one cohesive parent brand identity `[CONFIRMED]`:

1. **Logistics Division** — Transportation, freight, fleet, and logistics-related operations `[CONFIRMED]`.
2. **Construction Division** — Construction, infrastructure, engineering, and project-related operations `[CONFIRMED]`.

The platform serves as both a **brand showcase** (communicating corporate credibility, capabilities, fleet/equipment, and project portfolios) and a **digital lead-generation and operations intake engine** (capturing structured service enquiries, quote requests, consultation requests, and supporting future online payments through a provider-independent architecture).

### 1.2 Business Background
- **Observed Brand Name:** The existing brand emblem ([NLC Logistics Construction Emblem.png](file:///f:/NLC/Resources/NLC%20Logistics%20Construction%20Emblem.png)) displays the wordmark **`NARAYANA`** above **`LOGISTICS & CONSTRUCTION`**, paired with the **`NLC`** monogram `[EVIDENCED]`.
- **Legal Verification Required:** Formal legal entity name, corporate registration numbers, tax IDs (e.g., GST/CIN or regional equivalents), registered address, operating regions, and founding history are **not present in the workspace** and are marked `[PENDING APPROVAL]` (`GAP-BIZ-001`, `GAP-BIZ-002`, `GAP-BIZ-004`).
- **Digital Maturity:** NLC is building this platform from a greenfield state using a modern frontend stack, **Supabase** as the primary backend (PostgreSQL, Auth, Storage, RLS, Edge Functions), and a **GitHub-based** version-control and CI/CD workflow `[CONFIRMED]`.

### 1.3 Product Vision
To establish a **luxury, premium, corporate-industrial** digital presence for NLC that presents Logistics and Construction as authoritative, distinct yet synergistic divisions, converts prospective commercial clients into qualified enquiries, streamlines internal enquiry handling, and remains architecturally ready for future digital transactions without requiring platform re-engineering `[CONFIRMED]`.

### 1.4 Product Objectives

| Objective ID | Objective | Status | Success Measurement (Target = `[TBD]`) |
| :--- | :--- | :--- | :--- |
| `OBJ-01` | Establish a unified NLC parent brand gateway with clear, frictionless routing into Logistics and Construction divisions. | `[CONFIRMED]` | Division selection click-through rate; bounce rate (`[TBD]`). |
| `OBJ-02` | Deliver independent, domain-authentic user journeys, content, and navigation for both Logistics and Construction. | `[CONFIRMED]` | Pages per session & time on division pages (`[TBD]`). |
| `OBJ-03` | Capture structured, division-tagged enquiries, service requests, consultation requests, and quote requests into a centralized Supabase database. | `[PROPOSED]` | Form completion rate & valid lead submission rate (`[TBD]`). |
| `OBJ-04` | Provide an authenticated, role-gated internal workspace for admins, sales reps, and content managers to manage leads, services, projects, and media. | `[PENDING APPROVAL]` | Average enquiry response time & CMS update autonomy (`[TBD]`). |
| `OBJ-05` | Achieve premium corporate-industrial visual polish and purposeful motion without sacrificing accessibility, SEO, or Core Web Vitals. | `[CONFIRMED]` | Lighthouse Performance / Accessibility / SEO scores (`[TBD]`, target baselines in Section 7). |
| `OBJ-06` | Prepare a payment-provider-independent architecture enabling future online payments without redesigning core schemas or frontend flows. | `[CONFIRMED]` | Zero breaking schema or UI architecture changes when integrating a selected provider. |

### 1.5 Business Goals
- Increase inbound commercial lead quality by separating Logistics vs. Construction intake fields `[PROPOSED]`.
- Reduce manual back-and-forth by capturing structured enquiry context (division, service category, location, scope/attachments) at first contact `[PROPOSED]`.
- Strengthen enterprise trust and procurement readiness via structured capability, fleet/equipment, and project showcase pages `[PENDING APPROVAL]`.
- Centralize corporate media and content updates under Supabase rather than hard-coding copy and imagery in source files `[PROPOSED]`.
- Future-proof revenue workflows (e.g., booking deposits, consultation fees, invoice settlements) once payment requirements and a provider are approved `[CONFIRMED]`.

*Note: Quantitative business KPIs (monthly lead volume, revenue targets, conversion targets, geographic markets) are `[TBD]` — see `GAP-BIZ-007` and `GAP-BIZ-008`.*

### 1.6 Target Audience
- **Commercial & Enterprise Freight Buyers** evaluating transport, fleet, and logistics partners `[PENDING APPROVAL]`.
- **Real Estate, Industrial, & Infrastructure Clients** evaluating construction, engineering, and project execution partners `[PENDING APPROVAL]`.
- **Procurement Officers & Project Consultants** downloading credentials/specs or submitting RFQs/RFPs `[PENDING APPROVAL]`.
- **Job Seekers, Vendors & General Corporate Visitors** researching NLC's corporate profile (careers/vendor portal are `[PENDING APPROVAL]` / Phase 2+) `[PROPOSED]`.
- **Internal NLC Team Members** (administrators, sales representatives, content managers) managing digital content and incoming enquiries `[PROPOSED]`.

### 1.7 Core Value Proposition
- **One Brand, Two Industrial Pillars:** Clients dealing with both construction execution and freight/material logistics can engage a single trusted parent brand `[EVIDENCED]`.
- **Purpose-Built Experiences:** Visitors never wade through mixed, cluttered catalogs—each division speaks its own industry language, visual tone, and enquiry workflow `[CONFIRMED]`.
- **Enterprise-Ready Foundation:** Modern cloud backend (Supabase + PostgreSQL + RLS), strict security posture, controlled motion design, and extensible payment architecture `[CONFIRMED]`.

---

## 2. Business Architecture

### 2.1 Parent Brand & Dual-Division Model
NLC operates under a **branded-house / endorsed dual-division model**:
- **Parent Entity — NLC (`Narayana Logistics & Construction` `[EVIDENCED]`):** Owns the unified domain, corporate identity, legal/compliance pages, master navigation shell, shared infrastructure, admin console, and centralized enquiry/payment backbone.
- **Division A — NLC Logistics:** Owns its vertical branding accents, freight/transportation navigation, service catalog, fleet/vehicle showcase, shipment/service enquiry forms, quote requests, and (if approved) tracking module.
- **Division B — NLC Construction:** Owns its vertical branding accents, engineering/infrastructure navigation, service catalog, completed/ongoing project portfolio, construction equipment showcase, consultation requests, and project quote requests.

### 2.2 Shared Infrastructure vs. Independent Business Workflows

```mermaid
flowchart TB
    subgraph Parent["NLC Parent Brand Platform (Shared Infrastructure)"]
        Brand["Unified Domain, Header Shell & Footer"]
        CoreDB["Shared Supabase PostgreSQL + RLS"]
        CoreStorage["Shared Supabase Storage Buckets"]
        CoreAuth["Shared Auth & RBAC (Internal Staff)"]
        CoreEnquiry["Unified Enquiry & Quote Engine (division_id scoped)"]
        CorePay["Future Payment Abstraction Layer (Provider TBD)"]
        Admin["Shared Role-Gated Admin Console"]
    end

    subgraph Log["Logistics Division (Independent Experience)"]
        LogNav["Logistics Navigation & Identity Accent"]
        LogContent["Services · Fleet / Vehicles · Operations"]
        LogFlows["Shipment / Service Enquiry · Quote · Tracking (TBD)"]
    end

    subgraph Con["Construction Division (Independent Experience)"]
        ConNav["Construction Navigation & Identity Accent"]
        ConContent["Services · Projects Portfolio · Equipment"]
        ConFlows["Consultation · Project Enquiry · RFQ / Quote"]
    end

    Brand --> LogNav
    Brand --> ConNav
    LogNav --> LogContent --> LogFlows
    ConNav --> ConContent --> ConFlows
    LogFlows --> CoreEnquiry
    ConFlows --> CoreEnquiry
    CoreEnquiry --> CoreDB
    CoreEnquiry --> CorePay
    Admin --> CoreAuth
    Admin --> CoreDB
    Admin --> CoreStorage
```

### 2.3 Structural Sharing Principle
To avoid duplicating business logic between divisions `[CONFIRMED]`:
- **Shared Core Entities:** Divisions, services, showcase assets (vehicles/fleet & heavy equipment), enquiries, attachments, quote requests, site settings, media, and future payment transactions live in **normalized, `division_id`-scoped database tables**.
- **Shared UI & Validation Primitives:** Buttons, forms, modals, navigation shells, file uploaders, Zod validation schemas, and Supabase data access utilities are authored once and configured per division.
- **Division-Specific Configuration:** Dynamic form metadata, hero media, accent theme tokens (CSS custom properties), copy, and optional division-only widgets (e.g., future shipment tracking lookup vs. project phase timeline) are cleanly isolated by division context.

---

## 3. User Personas

> [!NOTE]
> Public website visitors and prospective customers do **not** require authentication in MVP. Authentication is scoped strictly to internal staff personas unless a future Customer Portal / Online Payment account feature is formally approved (`GAP-FUN-004`).

| Persona ID | Persona Name | Description & Goals | Primary Division | Auth Required? | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PER-01` | **General Website Visitor** | Discovers NLC via search, referral, or direct link; seeks to understand NLC's credibility, scale, and select the right division quickly. | Parent / Both | **No** | `[CONFIRMED]` |
| `PER-02` | **Logistics Customer (B2B / Commercial)** | Needs freight, transport, or fleet services; inspects service offerings and vehicle capabilities; submits shipment/service enquiries or quote requests; may later track shipments or pay invoices/deposits if approved. | Logistics | **No** (MVP); `[TBD]` for future tracking/portal/payments | `[PENDING APPROVAL]` |
| `PER-03` | **Construction Customer (Developer / Enterprise / Institutional)** | Evaluates NLC for infrastructure, civil, or building works; reviews completed/ongoing project portfolio and equipment; submits consultation requests, project enquiries, or RFQ documents. | Construction | **No** (MVP); `[TBD]` for future client portal/milestone payments | `[PENDING APPROVAL]` |
| `PER-04` | **Business Administrator** | Full oversight of platform settings, user roles, both divisions' enquiries, quotes, analytics overview, content governance, and future payment transaction reconciliation. | Both / Parent | **Yes** (`admin` / `super_admin` role) | `[PROPOSED]` |
| `PER-05` | **Content Manager** | Updates division copy, services, fleet/equipment listings, construction projects, and media assets in Supabase without developer deployment. | Assigned Division(s) or Both | **Yes** (`content_manager` role) | `[PROPOSED]` |
| `PER-06` | **Sales Representative** | Reviews incoming enquiries and quote requests for their assigned division(s), updates lead statuses, downloads attached RFQ/shipment files, and logs follow-up notes. | Assigned Division(s) or Both | **Yes** (`sales_rep` role) | `[PROPOSED]` |

---

## 4. Functional Requirements

Every requirement below uses a unique ID (`FR-<AREA>-<NNN>`), an explicit status tag, and priority:
- **P0:** Critical for initial MVP launch (assuming proposed MVP scope is approved).
- **P1:** High-value enhancement targeted for Phase 2 / fast-follow.
- **P2:** Future / conditional capability pending business approval or third-party selection.

> *All specific service names, vehicle types, and project categories referenced below are **structural placeholders**; actual NLC business catalog data must be supplied by the business owner (`GAP-LOG-001`, `GAP-CON-001`, `GAP-CON-002`).*

### 4.1 Global Platform, Homepage & Division Selection

| Feature ID | Status | Priority | Feature & Description | Business Purpose | User Interaction | Expected Outcome | Acceptance Criteria | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-GLB-001` | `[CONFIRMED]` | `P0` | **Corporate Homepage / Division Gateway:** Primary landing page introducing NLC's unified brand identity with prominent visual pathways to Logistics and Construction. | Immediately orient visitors and route them to the relevant business vertical. | Lands on `/`, views hero presentation, interacts with split division gateway panels or CTAs. | Clear brand comprehension and 1-click navigation to either `/logistics` or `/construction`. | Above-the-fold presents NLC identity + both division gateways on desktop & mobile; LCP within budget; accessible keyboard links. | Final brand copy & approved hero media (`GAP-BRD-002`, `GAP-BRD-005`). |
| `FR-GLB-002` | `[CONFIRMED]` | `P0` | **Unified Global Navigation & Division Switcher:** Persistent header featuring NLC emblem, top-level navigation, active division indicator, and 1-click switcher between Logistics and Construction. | Preserve unified corporate brand while enabling seamless vertical switching. | Clicks division switcher, dropdown menus, or mobile navigation drawer. | Navigates to target division without losing brand context; active division theme updates automatically. | Keyboard accessible (`Esc` closes menus/drawers); ARIA attributes present; active route highlighted; sticky transition performs at 60fps. | Information architecture sign-off. |
| `FR-GLB-003` | `[PROPOSED]` | `P0` | **Corporate About / Overview Page:** Unified page presenting NLC's mission, leadership/history placeholders, dual-division synergy, and safety/quality commitments. | Build corporate credibility for enterprise procurement teams. | Navigates to `/about`, reads structured sections, follows division/contact CTAs. | Visitor understands NLC's governance and operational model. | Zero placeholder lorem-ipsum in production; semantic heading hierarchy (`H1`–`H3`); SEO metadata configured. | Approved company profile content (`GAP-BIZ-001`, `GAP-BRD-005`). |
| `FR-GLB-004` | `[PROPOSED]` | `P0` | **Unified Contact Page & General Enquiry Form:** Central contact page showing verified office address(es), phone/email, operating hours, and division-tagged contact form. | Capture general corporate, partnership, or cross-division enquiries. | Selects division/topic, enters contact details and message, submits form. | Enquiry saved in Supabase `enquiries` table; user sees reference ID confirmation. | Client + server Zod validation; anti-bot check; accessible error states; reference ID returned on `201`. | Contact details & email notification config (`GAP-BIZ-005`, `GAP-TEC-006`). |
| `FR-GLB-005` | `[PROPOSED]` | `P0` | **Global Corporate Footer:** Persistent footer with division quick links, verified contact info, legal links (Privacy Policy, Terms), and social links (if any). | Provide consistent navigation and legal compliance links across all pages. | Scrolls to footer, selects link or legal document. | Navigates cleanly to target route or opens external link securely (`rel="noopener noreferrer"`). | Responsive multi-column layout; no broken links; copyright year dynamic. | Legal pages copy & verified contact info (`GAP-BIZ-002`, `GAP-SEC-001`). |
| `FR-GLB-006` | `[PROPOSED]` | `P0` | **Legal & Privacy Pages:** Dedicated routes for Privacy Policy, Terms of Use, and Cookie Policy (if non-essential analytics/cookies are used). | Meet baseline corporate governance and privacy-law disclosure requirements. | Clicks legal links in footer or form privacy notices. | Displays approved, readable legal documentation with last-updated date. | Content driven by approved legal text; readable line length; linked directly from all enquiry forms. | Jurisdiction & privacy counsel input (`GAP-SEC-001`). |
| `FR-GLB-007` | `[PROPOSED]` | `P1` | **Global SEO Metadata, Sitemap & Structured Data:** Dynamic page titles, meta descriptions, Open Graph tags, `sitemap.xml`, `robots.txt`, and JSON-LD `Organization` schema. | Maximize organic discoverability for both Logistics and Construction search intent. | Search engines crawl site; users share links on social/messaging apps. | Rich link previews and accurate indexing of division/service/project pages. | Unique `<title>` and description per route; canonical URLs set; valid JSON-LD; no `noindex` on public pages. | Approved domain name & copy (`GAP-TEC-004`). |
| `FR-GLB-008` | `[PROPOSED]` | `P1` | **Custom 404 / Error Recovery & Offline Resilience:** Branded `404` and error boundary views guiding users back to Homepage, Logistics, or Construction. | Prevent dead-ends and protect brand polish during unexpected errors. | Visits invalid URL or encounters a runtime/network error. | Displays luxury branded recovery page with division links and retry action. | Never leaks stack traces or internal DB errors; preserves global header/footer. | Shared layout shell. |

### 4.2 Logistics Division Functional Requirements

| Feature ID | Status | Priority | Feature & Description | Business Purpose | User Interaction | Expected Outcome | Acceptance Criteria | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-LOG-001` | `[CONFIRMED]` | `P0` | **Logistics Division Landing Page (`/logistics`):** Dedicated vertical hero (utilizing approved logistics video/imagery), division value proposition, key capabilities overview, fleet preview, and enquiry CTA. | Establish Logistics division's distinct maritime/industrial corporate identity. | Navigates to `/logistics`, explores visual hero and summary sections. | Visitor grasps Logistics scope and proceeds to services, fleet, or enquiry. | Distinct Maritime Steel Blue + Gold accent theme; video poster fallback; mobile responsive; `prefers-reduced-motion` supported. | Approved Logistics video licensing & copy (`GAP-BRD-002`, `GAP-LOG-001`). |
| `FR-LOG-002` | `[PENDING APPROVAL]` | `P0` | **Logistics Services Directory (`/logistics/services`):** Structured listing of published logistics, transportation, and freight services fetched dynamically from Supabase `services` (`division = logistics`). | Present structured capabilities without hard-coding content. | Browses/filters services by category, clicks service card. | Navigates to individual service detail view with contextual quote CTA. | Only `is_published = true` records shown; gracefully renders empty state if catalog not yet populated; SEO-friendly slugs. | Finalized Logistics service list (`GAP-LOG-001`). |
| `FR-LOG-003` | `[PENDING APPROVAL]` | `P0` | **Logistics Service Detail Page (`/logistics/services/[slug]`):** Deep-dive page for each service (scope, operational specs, highlights, gallery, FAQs if needed, pre-filled "Request Quote" CTA). | Convert high-intent visitors researching a specific service. | Reads service specifications, clicks "Request Quote / Enquire". | Opens enquiry/quote form pre-selected with `division=logistics` and `service_id`. | Dynamic SSG/ISR or SSR route; `404` on invalid/unpublished slug; structured CTA preserves service context. | `FR-LOG-002`, service copy & media. |
| `FR-LOG-004` | `[PENDING APPROVAL]` | `P0` | **Fleet & Transportation Showcase (`/logistics/fleet`):** Visual catalog showcasing vehicles, trailers, containers, or transport equipment with technical specifications (capacity, dimensions, availability status — actual fields `[TBD]`). | Demonstrate operational readiness and physical capacity to B2B clients. | Filters fleet assets by type/category; opens spec detail modal/page. | Visitor evaluates whether NLC's fleet fits their cargo requirements. | Fetches from unified `assets_catalog` (`division = logistics`); optimized responsive images; graceful fallback if specs omit optional fields. | Confirmed owned/partnered fleet details (`GAP-LOG-002`, `GAP-LOG-005`). |
| `FR-LOG-005` | `[PENDING APPROVAL]` | `P0` | **Shipment / Service Enquiry Form (`/logistics/enquire`):** Structured Logistics intake form capturing contact details, company, service type, origin/destination, cargo description/weight (optional), preferred timeline, and optional file attachments (e.g., packing list). | Capture actionable logistics lead data in a single step. | Completes form fields, optionally uploads PDF/image attachment, submits. | Stored as `enquiries` (`enquiry_type = 'service_enquiry'` or `'shipment_enquiry'`) + private attachment; displays reference ID. | Zod validation; MIME/size file check; private Storage signed-URL access; rate limited; success confirmation screen. | Final required Logistics form fields (`GAP-LOG-004`). |
| `FR-LOG-006` | `[PENDING APPROVAL]` | `P0` | **Logistics Quote Request Workflow (`/logistics/quote`):** Dedicated RFQ workflow for commercial freight quotes (route details, volume/dimensions, frequency, incoterms `[TBD]`, target date). | Support structured B2B pricing workflows without hard-coding public rates. | Submits multi-step or grouped quote form with optional attachment. | Creates linked `enquiries` + `quote_requests` record with `status = 'new'`. | Multi-section UX saves draft state locally in session (optional); strict server-side validation; confirmation displays quote reference. | Quote field & approval rules (`GAP-LOG-004`). |
| `FR-LOG-007` | `[PENDING APPROVAL]` | `P1` | **Logistics Service Coverage & Route Network Section:** Visual map or regional coverage listing showing served corridors, hubs, or zones. | Clarify geographic capability before a customer submits an enquiry. | Views regions/hubs; optionally clicks region to pre-fill enquiry context. | Clear geographic expectations without misleading unverified claims. | Actual coverage verified by owner; accessible text alternative for any interactive map. | Verified operating regions (`GAP-LOG-007`). |
| `FR-LOG-008` | `[PENDING APPROVAL]` | `P2` | **Shipment Tracking Lookup (`/logistics/track`):** Public or authenticated lookup by tracking/reference ID showing shipment status milestones. | Reduce repetitive inbound status-check calls if NLC offers trackable shipments. | Enters tracking/reference code, submits lookup. | Displays sanitized status timeline or friendly "not found" state. | **Not built unless approved.** Must prevent enumeration attacks (rate limiting + secondary verification e.g. PIN/email) and decide manual vs. ERP/GPS API source. | Business approval & backend data source (`GAP-LOG-003`). |
| `FR-LOG-009` | `[PENDING APPROVAL]` | `P1` | **Logistics Compliance, Safety & Certifications Showcase:** Dedicated section for verified licenses, transit insurance, safety standards, or carrier certifications. | Satisfy enterprise procurement compliance checks. | Reviews badges/certificates; optionally views verified PDF credentials. | Builds B2B trust using authentic, verifiable documentation. | Only owner-verified credentials displayed; no placeholder badge icons in production. | Verified certifications (`GAP-LOG-006`). |
| `FR-LOG-010` | `[PROPOSED]` | `P0` | **Logistics Business Communication Triggers:** Contextual click-to-call, click-to-email, and optional WhatsApp business link (if approved) scoped to Logistics contact desk. | Give urgent freight customers immediate direct outreach options. | Clicks phone/email/messaging CTA on desktop or mobile. | Launches native handler or pre-filled contact flow cleanly. | Uses verified division contact details from `site_settings`; tracks click events only if analytics approved. | Division contact channels (`GAP-BIZ-005`, `GAP-FUN-002`). |

### 4.3 Construction Division Functional Requirements

| Feature ID | Status | Priority | Feature & Description | Business Purpose | User Interaction | Expected Outcome | Acceptance Criteria | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-CON-001` | `[CONFIRMED]` | `P0` | **Construction Division Landing Page (`/construction`):** Dedicated vertical hero (utilizing approved construction aerial video/imagery), division value proposition, capabilities summary, featured projects, equipment highlight, and consultation CTA. | Establish Construction division's authoritative architectural-industrial identity. | Navigates to `/construction`, explores hero, stats (only verified), featured projects, CTAs. | Visitor understands NLC's engineering/construction stature and explores portfolio or enquires. | Distinct Industrial Amber Gold + Obsidian/Raw Concrete accent theme; dark scrim over daylight footage; accessible motion fallback. | Approved Construction video licensing, metadata stripping & copy (`GAP-BRD-002`, `GAP-CON-001`). |
| `FR-CON-002` | `[PENDING APPROVAL]` | `P0` | **Construction Services Directory (`/construction/services`):** Dynamic listing of published construction, civil, engineering, and infrastructure services from Supabase `services` (`division = construction`). | Communicate structured project capabilities clearly. | Browses/filters services by category; selects service detail card. | Navigates to service detail route with contextual consultation/quote CTA. | Published-only visibility via RLS; clean empty state; responsive editorial cards. | Finalized Construction service catalog (`GAP-CON-001`). |
| `FR-CON-003` | `[PENDING APPROVAL]` | `P0` | **Construction Service Detail Page (`/construction/services/[slug]`):** Comprehensive view covering scope, execution methodology placeholders, related completed/ongoing projects, and contextual enquiry CTA. | Convert developers/clients assessing technical fit. | Reviews scope and linked projects; clicks "Request Consultation". | Opens consultation/enquiry form pre-filled with `division=construction` and `service_id`. | Dynamic slug resolution; links related published projects; valid SEO schema. | `FR-CON-002`, `FR-CON-004`. |
| `FR-CON-004` | `[PENDING APPROVAL]` | `P0` | **Project Portfolio Listing (`/construction/projects`):** Filterable showcase of **Completed**, **Ongoing**, and (optional) **Upcoming** infrastructure/development projects stored in Supabase `projects`. | Provide tangible proof of execution capability and scale. | Filters by status (`completed` / `ongoing`), category, or sector; opens project case study. | Displays refined editorial grid of verified projects with cover imagery and summary metadata. | Filter state synced with URL query params (shareable); published-only RLS; pagination/load-more for scalability. | Real verified project data & photo rights (`GAP-CON-002`, `GAP-CON-007`). |
| `FR-CON-005` | `[PENDING APPROVAL]` | `P0` | **Project Case Study Detail Page (`/construction/projects/[slug]`):** Rich narrative view featuring project overview, status badge, location (generalized if NDA-restricted), timeline, scope metrics (optional), and ordered media gallery (`project_media`). | Showcase engineering craft and build enterprise buyer confidence. | Views gallery lightbox, technical overview, and CTA to enquire about similar work. | High-trust presentation without exposing confidential client/site data. | Lightbox keyboard-navigable (`Esc`, arrow keys); lazy-loaded optimized images; NDA/client-name anonymity supported via nullable field. | Approved project assets & NDA clearance (`GAP-CON-002`). |
| `FR-CON-006` | `[PENDING APPROVAL]` | `P0` | **Construction Equipment Showcase (`/construction/equipment`):** Catalog of heavy machinery, plant, and site equipment (e.g., excavators, loaders, cranes — actual inventory `[TBD]`) from unified `assets_catalog` (`division = construction`). | Showcase in-house execution strength and mechanical capacity. | Filters machinery by category; inspects key specs. | Reinforces project delivery reliability without duplicating fleet schema. | Shares data layer & UI card primitives with `FR-LOG-004`; supports optional availability/ownership labels. | Confirmed owned/leased equipment list (`GAP-CON-003`). |
| `FR-CON-007` | `[PENDING APPROVAL]` | `P0` | **Construction Service / Project Enquiry Form (`/construction/enquire`):** Structured intake capturing contact info, organization, project type, site location, estimated timeline, budget range (optional, `[TBD]`), and scope description. | Qualify construction leads effectively before engineering review. | Completes form, attaches optional briefs/drawings, submits. | Stored in `enquiries` (`division=construction`) + private attachment; returns reference ID. | Server-side Zod validation; file-size/type enforcement; rate limiting; clear privacy disclosure. | Required fields & file limits (`GAP-CON-005`, `GAP-CON-006`). |
| `FR-CON-008` | `[PENDING APPROVAL]` | `P0` | **Project Consultation Request Workflow:** Option for prospective clients to request an initial technical or site consultation (preferred contact mode, date/time preference — *non-automated request unless calendar integration approved*). | Capture high-value advisory conversations early in project lifecycle. | Submits consultation form with preferred scheduling window. | Creates `enquiries` record (`enquiry_type = 'consultation_request'`) flagged for sales/engineering follow-up. | Clearly communicates "request received — team will confirm slot" (no fake live booking!). | Consultation scheduling process (`GAP-CON-005`). |
| `FR-CON-009` | `[PENDING APPROVAL]` | `P1` | **Construction Quote / RFP Submission:** Structured quote request supporting optional BOQ/drawing/RFP attachment uploads (`enquiry_attachments` private bucket) and project parameters. | Accommodate formal B2B tender and RFQ submissions securely. | Uploads allowed PDF/document/image files and submits quote request. | Creates `enquiries` + `quote_requests` + `enquiry_attachments`; admin accesses via time-limited signed URLs. | Strict allowlist (e.g., PDF, PNG, JPG, XLSX/DOCX `[TBD]`); max file size enforced; never publicly readable URLs. | Approved file types & security limits (`GAP-CON-006`, `GAP-SEC-003`). |
| `FR-CON-010` | `[PENDING APPROVAL]` | `P1` | **Safety, Quality & Engineering Standards Section:** Dedicated showcase of verified HSE policies, structural/quality standards, and contractor licenses. | Meet institutional/government pre-qualification expectations. | Browses standards and verified credentials. | Reinforces operational discipline using authentic records only. | Zero unverified certifications; PDF downloads served from public bucket or verified links. | Verified safety/licensing docs (`GAP-CON-004`). |

### 4.4 Shared Enquiry, Quote & Communication Features

| Feature ID | Status | Priority | Feature & Description | Business Purpose | User Interaction | Expected Outcome | Acceptance Criteria | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-SHR-001` | `[PROPOSED]` | `P0` | **Unified Enquiry Submission Pipeline:** Single backend Edge Function processing Contact, Logistics Service/Shipment Enquiry, Construction Project Enquiry, Consultation Request, and Quote Requests into normalized tables. | Eliminate duplicate backend logic and enforce consistent security, validation, and audit logging. | Triggered transparently by all public forms across both divisions. | Atomic DB insert, reference number generation (e.g., `NLC-LOG-YYYYMMDD-XXXX` / `NLC-CON-YYYYMMDD-XXXX`), optional notification trigger. | Rejects malformed payloads; verifies anti-bot token; enforces rate limits; never leaks DB internals. | Supabase Edge Function + email provider (`GAP-TEC-006`). |
| `FR-SHR-002` | `[PROPOSED]` | `P0` | **Human-Readable Reference ID & Confirmation State:** Every successful submission returns a unique, non-sequential tracking/reference code and clear next-step expectations. | Provide immediate customer assurance and easy reference during follow-up. | Views post-submission confirmation screen (and optional email ack). | User can copy/save reference ID; double-submit prevented. | Submit button disables during in-flight request; idempotency key prevents duplicate DB rows on retries. | `FR-SHR-001`. |
| `FR-SHR-003` | `[PROPOSED]` | `P0` | **Secure File Attachment Upload:** Controlled upload flow for packing lists, site briefs, drawings, or RFQs into a private Supabase Storage bucket. | Support B2B enquiry documents without exposing sensitive client files publicly. | Selects/drags file(s) inside enquiry/quote form; views upload progress & remove option. | File uploaded via signed upload URL or Edge Function proxy; metadata saved in `enquiry_attachments`. | MIME magic-byte & extension validation; size limit enforced; randomized storage key; zero public read policy. | Approved file types & limits (`GAP-SEC-003`). |
| `FR-SHR-004` | `[PENDING APPROVAL]` | `P1` | **Automated Submission Notifications (Internal & Customer Ack):** Triggers transactional email (and optionally WhatsApp/SMS `[TBD]`) to the relevant division desk and confirmation receipt to the submitter. | Minimize lead response lag and reassure submitters. | Triggered asynchronously upon `enquiries` insert. | Division sales rep notified promptly; customer receives branded receipt with reference ID. | Failure to send email never fails DB persistence; logged for retry; no secrets in frontend. | Transactional email/messaging provider (`GAP-FUN-002`, `GAP-TEC-006`). |
| `FR-SHR-005` | `[PROPOSED]` | `P1` | **Anti-Spam / Bot Protection:** Privacy-respecting challenge/token verification (provider `[TBD]`, e.g., Cloudflare Turnstile / hCaptcha) + honeypot + server-side rate limiting. | Protect Supabase DB, storage, and email quota from automated abuse. | Transparent or lightweight user verification before form submit. | Legitimate users submit smoothly; bots rejected with `429`/`403`. | Verified server-side in Edge Function; accessible fallback available. | Anti-bot provider selection (`GAP-TEC-005`). |
| `FR-SHR-006` | `[PENDING APPROVAL]` | `P2` | **Downloadable Corporate Brochures / Capability Statements:** Controlled download links for PDF profiles per division (served from Supabase Storage). | Equip procurement teams with offline shareable documents. | Clicks "Download Profile" CTA. | Downloads optimized PDF cleanly; optional lead-gate toggle `[TBD]`. | Assets uploaded via Admin Console; file size optimized; accessible link labels with file format/size. | Official PDF brochures (`GAP-BRD-005`). |
| `FR-SHR-007` | `[PROPOSED]` | `P0` | **Dynamic Site Settings & Contact Registry:** Centralized `site_settings` records holding verified phone numbers, emails, office locations, social URLs, and feature flags (e.g., `payments_enabled = false`). | Avoid scattering contact info or feature toggles across source files. | Consumed by header, footer, contact pages, and division CTAs. | Single source of truth updatable by Admin. | Non-sensitive public keys only; sensitive config kept strictly in env vars/secrets. | `site_settings` schema & admin UI. |

### 4.5 Admin Console & Media Management Requirements

| Feature ID | Status | Priority | Feature & Description | Business Purpose | User Interaction | Expected Outcome | Acceptance Criteria | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-ADM-001` | `[PROPOSED]` | `P0` | **Authenticated Admin Shell (`/admin`):** Separate, clean, high-usability internal dashboard secured by Supabase Auth + RBAC (no public self-signup). | Isolate internal operations from public marketing animations and bundle weight. | Staff signs in at `/admin/login`, accesses role-filtered sidebar. | Authenticated session verified server-side; unauthorized requests redirected cleanly. | Zero public signup; session expiry enforced; optional MFA support (`GAP-SEC-004`); heavy public animation libs excluded from `/admin`. | Supabase Auth & role seeding (`GAP-FUN-001`). |
| `FR-ADM-002` | `[PROPOSED]` | `P0` | **Enquiry & Lead Management Inbox:** Filterable, searchable table of enquiries scoped by division, type, status (`new`, `in_review`, `quoted`, `won`, `closed`, `archived`), and assigned rep. | Enable disciplined lead tracking across both business units. | Filters inbox, opens enquiry detail drawer, views/downloads signed-URL attachments. | Complete visibility of customer requests without spreadsheets/lost emails. | Server-side pagination; RLS restricts `sales_rep` visibility to assigned division(s); audit timestamps shown. | `enquiries` & `enquiry_attachments` tables. |
| `FR-ADM-003` | `[PROPOSED]` | `P0` | **Enquiry Status Workflow & Internal Notes:** Controlled status transitions, assignee selection, internal follow-up notes, and chronological status audit log (`enquiry_status_logs`). | Maintain accountability and full history of every customer interaction. | Updates status dropdown, adds internal note, assigns rep. | Status updated atomically with actor ID and timestamp logged. | Internal notes never exposed to public APIs; transition history immutable to non-super-admins. | `FR-ADM-002`, `GAP-FUN-005`. |
| `FR-ADM-004` | `[PROPOSED]` | `P0` | **Quote Request Review & Quote Metadata Tracking:** View structured quote fields (`quote_requests`), record internal quote reference/amount/validity metadata, and update quote lifecycle status. | Bridge marketing enquiries to commercial quoting operations. | Opens linked quote request, attaches/records quoted summary. | Clean tracking of requested vs. issued quotes. | Does not expose unapproved pricing publicly; prepares FK link for future `payment_transactions`. | `FR-LOG-006`, `FR-CON-009`. |
| `FR-ADM-005` | `[PROPOSED]` | `P0` | **Division Content & Service Manager (CRUD):** Create, edit, reorder (`sort_order`), publish/unpublish Logistics & Construction services in Supabase. | Empower Content Managers to maintain offerings without code deploys. | Opens Services manager, fills structured fields, toggles Published. | Public site reflects updated published services cleanly. | Slug uniqueness validated per division; rich text sanitized against XSS; draft preview support `[P1]`. | `services` table & RLS. |
| `FR-ADM-006` | `[PROPOSED]` | `P0` | **Project Portfolio & Asset Catalog Manager (CRUD):** Manage Construction projects (`completed` / `ongoing`), ordered `project_media` galleries, and unified fleet/equipment listings (`assets_catalog`). | Keep visual showcases fresh and accurate as NLC grows. | Creates/edits project or asset, uploads/reorders images, sets cover image. | Changes propagate to public division galleries and detail views. | Alt-text field mandatory for published images (`WCAG`); drag/button reordering; safe delete confirmation. | `projects`, `project_media`, `assets_catalog`. |
| `FR-ADM-007` | `[PROPOSED]` | `P1` | **Centralized Media Library:** Dedicated UI to upload, inspect dimensions/size, categorize, replace, and delete public assets in Supabase Storage. | Prevent orphaned files, oversized uploads, and inconsistent asset organization. | Uploads image/video/PDF, copies reference, reviews usage metadata. | Optimized, organized media storage with enforced size/format guardrails. | Rejects oversized files; warns before deleting referenced assets; enforces `public-media` / `project-media` prefixes. | Supabase Storage buckets & policies. |
| `FR-ADM-008` | `[PROPOSED]` | `P1` | **Role & Site Settings Management (Admin-only):** Manage internal staff profiles, role assignments, division scopes, and `site_settings` contact/feature-flag values. | Keep governance centralized and auditable without developer intervention. | Admin invites user via server Edge Function, edits role or public contact record. | Least-privilege access maintained; site flags toggled safely. | Only `admin` / `super_admin` permitted; prevents self-lockout of last admin; invite flow uses server-only `service_role`. | `roles`, `profiles`, `site_settings`. |

### 4.6 Future Payment-Ready Functional Requirements (Dormant Until Approved)

> [!WARNING]
> **Payment Integration Is Strictly Deferred (`[TBD]` Provider)**
> No payment gateway (Razorpay, Stripe, PayPal, etc.) is selected or confirmed. All requirements below are **architectural readiness specifications (`P2`)** hidden behind a feature flag (`payments_enabled = false`) until business use cases and provider selection are formally approved (`GAP-PAY-001`–`GAP-PAY-006`).

| Feature ID | Status | Priority | Feature & Description | Business Purpose | User Interaction | Expected Outcome | Acceptance Criteria | Dependencies |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FR-PAY-001` | `[CONFIRMED]` | `P2` | **Feature-Flagged Payment Architecture:** System remains fully functional with payments disabled (`payments_enabled = false`) while exposing normalized data models and adapter interfaces for future activation. | Avoid speculative gateway lock-in and future re-architecture. | Transparent to MVP users; toggled by Admin/Config only when ready. | Zero broken flows when disabled; seamless opt-in when enabled. | No gateway SDKs bundled into MVP frontend; DB tables ready via migration. | Business approval of payment phase (`GAP-PAY-001`). |
| `FR-PAY-002` | `[PENDING APPROVAL]` | `P2` | **Potential Payment Initiation (Quote Deposit / Service Booking / Consultation Fee / Milestone Invoice):** Initiate server-verified payment intent linked to an approved `quote_request` or `enquiry`. | Support online revenue collection once commercial model is defined. | User clicks secure payment link generated for an approved quote/reference. | Server creates `payment_transactions` record (`pending`) and redirects/opens hosted checkout of chosen provider. | Amount & currency strictly fetched server-side from DB; client cannot tamper with amount. | Provider selection (`GAP-PAY-002`) & pricing/tax rules (`GAP-PAY-003`). |
| `FR-PAY-003` | `[PENDING APPROVAL]` | `P2` | **Server-Side Payment Verification & Status Lifecycle:** Authoritative status transitions (`initiated` → `pending` → `authorized` → `captured` / `succeeded` / `failed` / `cancelled` / `refunded`). | Prevent spoofed success pages or lost payment updates. | User returns from checkout; UI polls/displays server-verified status. | UI reflects true server state reconciled against webhook/provider API. | Redirect query params alone **never** mark a transaction paid. | `PaymentProviderAdapter` implementation. |
| `FR-PAY-004` | `[PENDING APPROVAL]` | `P2` | **Secure Webhook Receiver & Idempotency:** Edge Function receiving signed provider webhooks, verifying HMAC/signatures, deduplicating via `provider_event_id`, and persisting raw event audit logs. | Guarantee eventual consistency even if customer closes browser mid-checkout. | System-to-system webhook callback from external provider (`TBD`). | Transaction updated safely once; duplicate deliveries acknowledged (`200 OK`) without double-processing. | Signature failure returns `401`/`400` and logs security event; raw payload stored securely. | Selected provider webhook spec (`GAP-PAY-002`). |
| `FR-PAY-005` | `[PENDING APPROVAL]` | `P2` | **Admin Payment Transaction Log & Reconciliation View:** Read-only ledger inside `/admin` displaying transactions, statuses, linked enquiries/quotes, webhook audit status, and reconciliation exceptions (CSV export `[TBD]`). | Support finance auditing and dispute resolution. | Admin filters transactions by division, status, date range, or discrepancy flag. | Accurate audit trail linking external provider references to NLC records. | Restricted to `admin` / `finance` role (future); no card numbers/CVV ever stored. | Reconciliation rules (`GAP-PAY-006`). |
| `FR-PAY-006` | `[PENDING APPROVAL]` | `P2` | **Refund / Cancellation Initiation Support (If Approved):** Controlled admin-initiated full or partial refund workflow mapped through the adapter interface. | Support commercial cancellations and overpayments cleanly. | Admin submits refund reason on a `succeeded` transaction. | Adapter calls provider refund API; status & `refunded_amount` updated via audit log/webhook. | Requires elevated role confirmation; tracks reason, actor, and provider refund ID. | Refund policy approval (`GAP-PAY-004`). |

---

## 5. User Journeys

### 5.1 Journey 1 — Homepage to Logistics Division
```mermaid
flowchart LR
    A["Visitor lands on '/' (NLC Gateway)"] --> B["Views Unified Brand Hero & Dual Division Split"]
    B --> C["Selects 'Logistics Division' CTA or Header Switcher"]
    C --> D["Navigates to '/logistics' (Steel Blue & Gold Accent Theme)"]
    D --> E["Watches/Views Optimized Logistics Hero & Value Prop"]
    E --> F{"Primary Interest"}
    F -->|"Explore Capabilities"| G["/logistics/services -> Service Detail"]
    F -->|"Inspect Capacity"| H["/logistics/fleet -> Vehicle/Fleet Specs"]
    F -->|"Ready to Talk"| I["/logistics/enquire or /logistics/quote"]
    G --> I
    H --> I
```

### 5.2 Journey 2 — Homepage to Construction Division
```mermaid
flowchart LR
    A["Visitor lands on '/' (NLC Gateway)"] --> B["Views Unified Brand Hero & Dual Division Split"]
    B --> C["Selects 'Construction Division' CTA or Header Switcher"]
    C --> D["Navigates to '/construction' (Amber Gold & Obsidian Theme)"]
    D --> E["Views Aerial Construction Hero & Capabilities Overview"]
    E --> F{"Primary Interest"}
    F -->|"Evaluate Proof"| G["/construction/projects (Filter: Completed/Ongoing) -> Case Study"]
    F -->|"Explore Services"| H["/construction/services -> Service Detail"]
    F -->|"Inspect Machinery"| I["/construction/equipment -> Equipment Specs"]
    G --> J["/construction/enquire or Consultation Request"]
    H --> J
    I --> J
```

### 5.3 Journey 3 — Logistics Service / Shipment Enquiry
```mermaid
sequenceDiagram
    actor C as Logistics Customer
    participant UI as Logistics Frontend (/logistics/enquire)
    participant ST as Supabase Storage (Private)
    participant EF as Edge Function (submit-enquiry)
    participant DB as Supabase PostgreSQL
    participant N as Notification Service (TBD)

    C->>UI: Opens enquiry (optional pre-filled service_id)
    C->>UI: Enters route, cargo summary, contact info & optional file
    UI->>UI: Client-side Zod validation & anti-bot challenge
    opt Has File Attachment
        UI->>EF: Request signed upload URL (type/size validated)
        EF-->>UI: Time-limited upload URL + randomized key
        UI->>ST: Direct PUT upload to private bucket
    end
    UI->>EF: POST /submit-enquiry (division='logistics', payload, attachmentKeys, idempotencyKey)
    EF->>EF: Verify anti-bot token, rate limit & server Zod schema
    EF->>DB: Insert enquiry + quote_request (if applicable) + attachments + status_log
    DB-->>EF: Committed + generated reference_code
    EF-->>N: Async notification (Logistics desk + customer ack)
    EF-->>UI: 201 Created { reference_code }
    UI-->>C: Confirmation screen with Reference ID & next steps
```

### 5.4 Journey 4 — Construction Project Enquiry & Consultation Request
```mermaid
flowchart TD
    A["Construction Customer visits Project/Service page or /construction/enquire"] --> B{"Selects Intent"}
    B -->|"General Project Enquiry"| C["Project Scope Form (Sector, Location, Timeline, Message)"]
    B -->|"Consultation Request"| D["Consultation Form (Preferred Mode, Date Window, Brief)"]
    B -->|"Formal Quote / RFP"| E["Quote/RFP Form (Scope + Optional BOQ/Drawing Upload)"]
    C --> F["Validate Inputs + Anti-Bot Check"]
    D --> F
    E --> G["Validate File Type/Size -> Upload to Private Bucket"]
    G --> F
    F --> H["Edge Function: submit-enquiry (division='construction')"]
    H --> I["Save to Supabase PostgreSQL + Status='new'"]
    I --> J["Show Reference ID & Note: Team will review & confirm"]
    I --> K["Async Notify Construction Sales/Engineering Desk"]
```

### 5.5 Journey 5 — General Contact Submission
```mermaid
flowchart LR
    A["Visitor clicks 'Contact' in Header/Footer"] --> B["Opens '/contact'"]
    B --> C["Views Verified NLC Offices, Phone, Email & Hours"]
    C --> D["Completes Contact Form (Selects: General / Logistics / Construction)"]
    D --> E{"Client Validation OK?"}
    E -->|"No"| F["Inline Accessible Field Errors"]
    F --> D
    E -->|"Yes"| G["Edge Function: submit-enquiry (type='contact')"]
    G --> H["Persisted in Supabase DB with Reference ID"]
    H --> I["Confirmation Banner + Next-Step SLA Message"]
```

### 5.6 Journey 6 — Future Payment Workflow (Provider-Independent, Deferred `P2`)
```mermaid
sequenceDiagram
    actor C as Customer
    actor A as NLC Admin
    participant UI as Web Platform (/pay/:token)
    participant EF as Edge Functions (Payment Layer)
    participant DB as Supabase PostgreSQL
    participant PG as External Payment Provider (TBD)

    Note over C,PG: Feature dormant while payments_enabled = false
    A->>DB: Approves Quote & generates secure payment link / intent request
    C->>UI: Opens secure payment summary (Quote Ref, Server Amount, Division)
    C->>UI: Clicks "Proceed to Pay"
    UI->>EF: POST /create-payment-intent (quote_id / token)
    EF->>DB: Fetch authoritative amount & currency from DB (never trust client)
    EF->>PG: PaymentProviderAdapter.createPayment()
    PG-->>EF: provider_session_id + checkout_url
    EF->>DB: Insert payment_transactions (status='pending')
    EF-->>UI: Return hosted checkout_url
    UI->>PG: Redirects customer to hosted checkout (PCI SAQ A)
    C->>PG: Completes or cancels payment
    PG-->>EF: Signed Webhook POST /payment-webhook-handler
    EF->>EF: Verify signature + check idempotency (provider_event_id)
    EF->>DB: Log payment_webhook_events + update payment_transactions status
    PG->>UI: Redirects customer back to /pay/status?tx=...
    UI->>EF: GET verified status from DB (never trust redirect params)
    EF-->>UI: Authoritative status (succeeded / pending / failed)
    UI-->>C: Displays receipt confirmation or retry guidance
```

### 5.7 Journey 7 — Administrative Enquiry Management
```mermaid
flowchart TD
    A["Staff visits /admin/login"] --> B["Authenticates via Supabase Auth (+ MFA if required)"]
    B --> C{"RBAC Role Check"}
    C -->|"Invalid / Inactive"| D["Access Denied + Sign Out"]
    C -->|"Valid (Admin / Sales Rep)"| E["Loads Role- & Division-Scoped Enquiry Inbox"]
    E --> F["Filters by Division, Status ('new'), Type, or Date"]
    F --> G["Opens Enquiry / Quote Detail View"]
    G --> H["Downloads Attachments via Time-Limited Signed URL"]
    G --> I["Updates Status (e.g., new -> in_review -> quoted -> won/closed)"]
    I --> J["Adds Internal Follow-Up Note & Assignee"]
    J --> K["Persists Update + Appends Immutable enquiry_status_logs Entry"]
```

---

## 6. UI/UX Requirements

### 6.1 Design Philosophy
**Direction:** **Luxury / Premium / Corporate / Industrial** `[CONFIRMED]`.

- **Visual Character:** Authoritative architectural geometry, restrained metallic gold accents, generous negative space, crisp editorial typography, deep industrial contrast, and disciplined motion—reminiscent of global infrastructure conglomerates and premium maritime/engineering groups rather than generic template websites.
- **Anti-Clutter Principle:** Visual luxury is achieved through hierarchy, lighting, composition, precision grids, and micro-craft—never through excessive glowing gradients, busy particle soup, or distracting animations that compromise readability or conversion.
- **Emblem Evolution Note:** The audited [NLC Logistics Construction Emblem.png](file:///f:/NLC/Resources/NLC%20Logistics%20Construction%20Emblem.png) contains rich metallic shading and detailed 3D vehicles on a solid white background (`Format24bppRgb`). A simplified transparent-background vector logo suite (monogram + wordmark + light/dark variants) is strongly recommended for crisp navigation headers, footers, and favicons (`GAP-BRD-001`).

### 6.2 Parent Brand & Dual-Division Visual Personality

| Dimension | NLC Parent Brand | Logistics Division | Construction Division |
| :--- | :--- | :--- | :--- |
| **Core Mood** | Executive, Monumental, Unified | Dynamic, Precision-Driven, Global Corridor | Grounded, Structural, Engineering Rigor |
| **Primary Surface** | Obsidian Carbon (`#0A0A0B`) & Clean Alabaster (`#F8F7F4`) alternating bands | Deep Slate Navy / Obsidian with Crisp Daylight contrast blocks | Raw Architectural Charcoal / Warm Concrete Stone |
| **Primary Brand Accent** | NLC Metallic Amber-Gold (`#D8920A`) | NLC Gold (`#D8920A`) paired with **Maritime Steel Blue** (`#164875`) | NLC Gold (`#D8920A`) paired with **Heavy-Equipment Ochre/Bronze** (`#B56B00`) |
| **Imagery Motif** | Dual-horizon compositions, geometric dividers, balanced symmetry | Port terminals, container corridors, highway logistics, fleet rhythm (see `download.mp4`) | Structural frames, aerial progress, steel/concrete geometry, cranes/earthmovers (see `42926-434300944.mp4`) |
| **Motion Signature** | Measured architectural reveal, deliberate split-gateway hover | Directional horizontal glide, smooth parallax corridor tracking | Vertical structural assembly, grounded mechanical ease curves |

### 6.3 Color Palette & Design Tokens
*Core base hues are sampled directly from [NLC Logistics Construction Emblem.png](file:///f:/NLC/Resources/NLC%20Logistics%20Construction%20Emblem.png) (obsidian `#000000`–`#202020`, amber gold `#C07000`–`#F0A000`, container steel blue `#002040`–`#104070`) and refined into accessible UI tokens `[PROPOSED]`.*

| Token Name | Hex Value | Role | Usage & WCAG Contrast Notes |
| :--- | :--- | :--- | :--- |
| `--nlc-obsidian` | `#0A0A0B` | Primary dark surface | Dark hero sections, footer, primary dark buttons. Text `#F8F7F4` yields >18:1 contrast. |
| `--nlc-graphite` | `#16171A` | Elevated dark surface | Cards, header on scroll, modals on dark bands. |
| `--nlc-slate-border` | `#2A2C32` | Dark structural hairline | Subtle 1px architectural dividers and card strokes. |
| `--nlc-alabaster` | `#F8F7F4` | Primary light surface | Content bands, enquiry forms, editorial reading zones. Text `#111214` yields >17:1. |
| `--nlc-concrete` | `#ECEAE4` | Secondary light surface | Subtle tinted bands, spec tables, alternate panels. |
| `--nlc-ink` | `#111214` | Primary light-mode text | Headings and high-emphasis body text. |
| `--nlc-ink-muted` | `#52555E` | Secondary light-mode text | Metadata, captions, helper text (verify ≥4.5:1 on `#F8F7F4`). |
| `--nlc-gold-primary` | `#D8920A` | Brand signature gold | Borders, active indicators, key accents, dark-surface highlights (>7:1 on `#0A0A0B`). |
| `--nlc-gold-bright` | `#F0A818` | Hover / shimmer accent | Button hover sheen, focus highlights on dark surfaces. |
| `--nlc-gold-deep` | `#9A5E00` | Light-surface gold text/border | Use `#9A5E00` (not `#D8920A`) for small text on `#F8F7F4` to satisfy WCAG AA ≥4.5:1. |
| `--nlc-log-blue` | `#164875` | Logistics accent | Badges, route indicators, division accent borders (`#FFFFFF` text >9:1). |
| `--nlc-log-navy` | `#0B223A` | Logistics deep surface | Logistics hero overlays, division footer/CTA bands. |
| `--nlc-con-bronze` | `#B56B00` | Construction accent | Construction tags, metric dividers, structural lines. |
| `--nlc-con-charcoal` | `#1E1D1B` | Construction deep surface | Warm stone-tinted dark surface matching concrete/steel footage. |
| `--nlc-success` / `--nlc-warning` / `--nlc-error` / `--nlc-info` | `#1B7F4B` / `#C47B00` / `#C4342D` / `#1D649C` | Semantic status | Form validation, project/enquiry status pills (never rely on color alone—pair with text/icon). |

### 6.4 Typography System `[PROPOSED]`
*(Font licensing and web-font self-hosting confirmation tracked in `GAP-BRD-004`.)*
- **Display / Headings:** Geometric architectural sans-serif (e.g., *Syne*, *Space Grotesk*, or *Plus Jakarta Sans* ExtraBold/SemiBold — final pair selected in Phase 2 brand approval) with tight display tracking (`-0.02em` to `-0.03em`) echoing the angular `NARAYANA` wordmark.
- **Body / UI:** Clean, highly legible corporate sans-serif (e.g., *Inter* or *DM Sans*) optimized for specs, forms, and long-form case studies (`line-height: 1.6`).
- **Numeric / Specs / Codes:** Tabular numerals (`font-variant-numeric: tabular-nums`) or clean monospace (e.g., *JetBrains Mono*) for reference IDs (`NLC-LOG-...`), fleet capacities, dates, and project metrics.
- **Fluid Type Scale (Clamp-based):**
  - Hero Display `H1`: `clamp(2.5rem, 5.5vw, 5rem)`
  - Section Title `H2`: `clamp(1.875rem, 3.5vw, 3.25rem)`
  - Card/Subsection `H3`: `clamp(1.25rem, 2vw, 1.75rem)`
  - Body Default: `1rem` (16px minimum; never below 14px for UI metadata).
  - Micro Overline / Kicker: `0.75rem`–`0.8125rem`, uppercase, `+0.12em` tracking.

### 6.5 Spacing, Grid & Layout System
- **Base Unit:** `4px` / `8px` rhythmic spacing system (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`).
- **Desktop Container:** Max width `1440px` (`max-w-[1440px]`) for editorial/hero bands; `1280px` comfortable reading frame for catalogs/forms; `68ch` max measure for prose.
- **Grid:** 12-column desktop (`24px`–`32px` gutter), 8-column tablet, 4-column mobile (`16px`–`20px` outer margin).
- **Section Rhythm:** Generous vertical breathing room (`py-20` to `py-32` desktop; `py-12` to `py-16` mobile) reinforcing luxury restraint.
- **Border Radii:** Sharp-industrial architectural radii (`0px`–`4px` for structural cards/media, `2px`–`4px` for primary buttons, `9999px` only for subtle status chips/dots).

### 6.6 Navigation System
- **Top Utility/Primary Bar (Height `76px`–`84px` desktop, `64px` mobile):**
  - Left: Compact NLC logo mark + wordmark linking to `/`.
  - Center: Context-aware primary navigation (Parent mode: *About, Logistics, Construction, Contact*; Inside Logistics: *Overview, Services, Fleet, Enquire*; Inside Construction: *Overview, Services, Projects, Equipment, Enquire*).
  - Right: Compact **Division Switcher pill** (`Logistics | Construction`) + single high-contrast primary CTA (`Request a Quote` / `Enquire`).
- **Mobile Drawer:** Full-height dark obsidian drawer with clear large tap targets (`≥48px`), division switcher pinned at top, and direct contact links at bottom.
- **Breadcrumbs:** Subtle architectural breadcrumb trail on all depth-2/3 routes (e.g., `NLC / Construction / Projects / [Title]`).

### 6.7 Button Design System & CTA Hierarchy
| Tier | Style | Purpose | States |
| :--- | :--- | :--- | :--- |
| **Primary CTA** | Solid NLC Gold (`#D8920A`) with Obsidian text (dark bands) OR Solid Obsidian (`#0A0A0B`) with White/Gold text (light bands) | Highest-priority conversion (`Request a Quote`, `Submit Enquiry`, `Explore Division`) | Hover lift/sheen, `focus-visible` 2px gold ring, active depress, disabled muted, loading spinner preserving button width. |
| **Secondary CTA** | 1px crisp architectural outline (`#D8920A` / `#FFFFFF` on dark; `#111214` on light) | Secondary navigation (`View Fleet`, `View Case Study`) | Smooth fill sweep transition (CSS/Motion). |
| **Tertiary / Text Link** | Underlined text + directional arrow icon | Contextual inline jumps (`Learn more →`, `Back to Projects`) | Animated arrow nudge (`translateX(4px)`). |
| **Destructive (Admin only)** | Muted crimson outline / solid confirm modal | Delete media, archive record | Explicit double-confirmation modal required. |

### 6.8 Card Designs
- **Service Cards:** Clean vertical or asymmetric grid tile, subtle `1px` architectural hairline border, index number (`01`, `02`), concise summary, optional cover thumbnail, bottom-aligned directional arrow link. Consistent heights across rows.
- **Fleet / Equipment Cards (`assets_catalog`):** High-ratio (`16:10` / `4:3`) sharp-edge photo frame, top status/category chip, bold title, max 3–4 scannable spec key-values (tabular numerals), "View Specifications" CTA.
- **Project Portfolio Cards:** Editorial large-format photography with subtle bottom dark gradient scrim, status badge (`Completed` / `Ongoing`), location/year metadata, title, hover scale (`1.03` clipped inside overflow frame).

### 6.9 Form Design
- Placed on high-contrast light surface (`#F8F7F4`) or clean elevated dark surface with clear field borders (`≥3:1` non-text contrast per WCAG 2.1).
- Explicit persistent `<label>` above every input (never placeholder-only).
- Logical grouping (e.g., *1. Contact Details*, *2. Division Scope / Route*, *3. Attachments*, *4. Review & Submit*).
- Inline validation on blur/submit with `aria-describedby` linking error messages to inputs.
- Visible privacy consent notice linking to `/legal/privacy`.
- Drag-and-drop + keyboard file picker showing file name, size, upload progress, and remove button.

### 6.10 Image & Video Background Treatment
Grounded directly in the audited assets in `f:\NLC\Resources\`:
- **Hero Video Rules:**
  - Videos must be muted, `playsInline`, `loop`, `autoPlay` (disabled under `prefers-reduced-motion` or `Save-Data`), and **never exceed performance budgets** (transcoded WebM + MP4 with `faststart`, stripped metadata, target `≤3–5 MB` for 1080p hero loop).
  - Mandatory high-resolution **poster image** matching frame 0 to prevent blank flashes and protect LCP.
  - **Dark Gradient Scrim Overlay** (e.g., `linear-gradient` 55–75% obsidian/navy opacity) over video so white/gold typography always meets WCAG AA ≥4.5:1 contrast.
  - Specific note on **`42926-434300944.mp4` (Construction candidate):** Raw file is **40.66 MiB / 20.86 Mbps** with daylight concrete tones and embedded GPS metadata—must be compressed (~90%+ size reduction), metadata-stripped, subtly color-graded darker/warmer, and licensing-verified before use.
  - Specific note on **`download.mp4` (Logistics candidate):** Raw file is **5.17 s** (`yuvj420p` mismatch)—must be re-encoded to standard `yuv420p`, checked for smooth loop seam, and licensing-verified.
- **Photography:** Consistent aspect ratios, subtle moody industrial grading, `object-cover` with configurable focal points, mandatory descriptive `alt` text.

### 6.11 Responsive Behavior
- **Breakpoints:** Mobile `<640px`, Tablet `640px–1023px`, Laptop `1024px–1279px`, Desktop `1280px–1535px`, Wide `≥1536px`.
- **Mobile-First Simplification:** Heavy WebGL/3D canvases, magnetic cursor effects, and multi-layer parallax degrade gracefully to crisp static/poster images and lightweight CSS transitions on touch/mobile devices.
- **Touch Targets:** Minimum `44×44px` (`48×48px` preferred) on all interactive controls.
- **Tables (Admin / Specs):** Horizontal scroll wrapper with sticky primary column or stacked card view on small viewports.

### 6.12 Accessibility (`WCAG 2.1 AA`)
- Semantic HTML5 landmarks (`header`, `nav`, `main`, `section`, `footer`), single `H1` per page.
- Color contrast `≥4.5:1` for normal text, `≥3:1` for large text and UI boundaries.
- Complete keyboard navigation, visible `:focus-visible` outlines (never `outline: none` without replacement), skip-to-content link.
- Respects `@media (prefers-reduced-motion: reduce)` globally across CSS, GSAP, Motion, Lenis, Lottie, and R3F.
- Accessible video pause/play toggle or static fallback for looping hero backgrounds >5 seconds (WCAG 2.2.2 Pause, Stop, Hide).

---

## 7. Non-Functional Requirements

| NFR ID | Category | Requirement Specification | Target / Benchmark | Status |
| :--- | :--- | :--- | :--- | :--- |
| `NFR-PERF-001` | Performance | Core Web Vitals on public landing & division pages (mobile 4G & desktop). | LCP `≤ 2.5s`, INP `≤ 200ms`, CLS `≤ 0.1` | `[PROPOSED]` |
| `NFR-PERF-002` | Performance | Initial route JS budget (excluding lazy-loaded conditional 3D/Lottie chunks). | First-load JS target `≤ 180 KB` gzipped; hero video `≤ 5 MB` | `[PROPOSED]` |
| `NFR-SCAL-001` | Scalability | Stateless frontend delivery via CDN edge; Supabase Postgres indexed for growing catalog & enquiry logs. | Supports 10× traffic spikes without code changes; paginated Admin queries | `[PROPOSED]` |
| `NFR-SEC-001` | Security | Zero `service_role` keys in client bundles; strict Supabase RLS on all tables; server-side input validation; private bucket for enquiry files. | OWASP Top 10 baseline compliance; CSP & HSTS headers enabled | `[CONFIRMED]` |
| `NFR-SEC-002` | Security | Rate limiting & anti-bot protection on all public submission endpoints. | Rejects automated flood bursts cleanly (`429`) | `[PROPOSED]` |
| `NFR-A11Y-001` | Accessibility | Public website conforms to WCAG 2.1 Level AA; respects `prefers-reduced-motion`. | Lighthouse Accessibility `≥ 95`; zero critical axe violations | `[CONFIRMED]` |
| `NFR-SEO-001` | SEO | Server-rendered / pre-rendered HTML for all public corporate, division, service, and project pages; clean slugs, canonical URLs, sitemap, JSON-LD. | Lighthouse SEO `≥ 95`; zero duplicate titles/H1s | `[PROPOSED]` |
| `NFR-RESP-001` | Responsiveness | Seamless layout from `320px` compact mobile through `2560px` ultrawide desktop. | Zero horizontal overflow; readable typography at all viewports | `[CONFIRMED]` |
| `NFR-COMPAT-001` | Browser Compatibility | Latest 2 stable versions of Chrome, Edge, Firefox, Safari (desktop & iOS/Android). | Graceful video/WebGL fallbacks when unsupported | `[PROPOSED]` |
| `NFR-REL-001` | Reliability | Enquiry persistence atomic and decoupled from email delivery; graceful error boundaries. | Zero silent form submission drops; email failure never loses DB lead | `[PROPOSED]` |
| `NFR-MAINT-001` | Maintainability | TypeScript strict mode, shared Zod schemas, single normalized Supabase schema, lint/format/test CI gates. | Zero TypeScript errors; automated CI required prior to merge | `[PROPOSED]` |
| `NFR-AVAIL-001` | Availability | Managed CDN hosting + managed Supabase cloud availability SLAs. | Target uptime per selected hosting/Supabase tier (`[TBD]` `GAP-TEC-003`) | `[PENDING APPROVAL]` |
| `NFR-PRIV-001` | Data Privacy | Data minimization on forms; explicit privacy notices; private attachment access; retention/deletion policy compliant with applicable jurisdiction (`[TBD]`). | Applicable law confirmed prior to launch (`GAP-SEC-001`) | `[PENDING APPROVAL]` |

---

## 8. Scope Management

### 8.1 MVP Scope (Release 1 — Proposed Baseline)
- Unified NLC corporate homepage & division gateway (`FR-GLB-001`–`006`, `008`)
- Logistics landing page, services catalog/detail, fleet showcase, shipment/service enquiry, quote request, direct contact triggers (`FR-LOG-001`–`006`, `010`)
- Construction landing page, services catalog/detail, completed/ongoing project portfolio & case studies, equipment showcase, project enquiry, consultation request (`FR-CON-001`–`008`)
- Unified submission Edge Function, reference IDs, private attachment uploads, dynamic site settings (`FR-SHR-001`–`003`, `007`)
- Core Admin Console: Auth, Enquiry Inbox, Status workflow + audit log, Quote tracking, Services/Projects/Equipment CRUD (`FR-ADM-001`–`006`)
- Core CSS + Lenis + Motion + selective GSAP animations honoring `prefers-reduced-motion`
- Future-ready payment database schema & abstract TypeScript adapter contract (dormant, `payments_enabled = false`)

### 8.2 Phase 2 Scope (Fast-Follow Enhancements)
- Global SEO JSON-LD & automated sitemap tuning (`FR-GLB-007`)
- Logistics route/coverage map (`FR-LOG-007`) & verified certifications showcase (`FR-LOG-009`)
- Construction formal RFP/BOQ workflow refinements (`FR-CON-009`) & HSE standards showcase (`FR-CON-010`)
- Automated email/WhatsApp notifications (`FR-SHR-004`), anti-bot tuning (`FR-SHR-005`), downloadable corporate brochures (`FR-SHR-006`)
- Full Media Library UI (`FR-ADM-007`) & Admin Role/Settings UI (`FR-ADM-008`)
- Conditional advanced motion (Lottie micro-assets or isolated R3F/Three.js hero accent — only if justified by design & performance budget)

### 8.3 Future Enhancements (Phase 3+)
- Shipment Tracking Lookup (`FR-LOG-008`) — requires operational data source approval
- External Payment Gateway Integration (`FR-PAY-002`–`006`) — requires use-case & provider approval
- Customer self-service portal (if B2B repeat clients need login history, invoices, or project milestone tracking)
- Multi-language / localization support (if operating across regions — `GAP-BRD-007`)
- CRM / ERP synchronization webhooks (e.g., HubSpot, Zoho, SAP — `[TBD]`)

### 8.4 Out-of-Scope (Initial Release)
- Live real-time GPS fleet map telemetry
- Automated instant freight pricing calculator / dynamic bidding engine
- Full ERP / HR / Payroll / Inventory / Accounting software
- Public customer self-registration & social login
- Processing/storing raw payment card data (PCI-DSS scope)
- Native iOS / Android mobile applications

### 8.5 Business Decisions Pending Approval
All open items are centrally tracked with ownership and blocking impact in [NLC_REQUIREMENT_GAP_ANALYSIS.md](file:///f:/NLC/NLC_REQUIREMENT_GAP_ANALYSIS.md), including:
- Legal identity, registration, offices, & applicable privacy law (`GAP-BIZ-001`–`005`, `GAP-SEC-001`)
- Actual Logistics services, fleet ownership, & tracking need (`GAP-LOG-001`–`007`)
- Actual Construction services, project portfolio, & equipment (`GAP-CON-001`–`007`)
- Logo vector master & video licensing/provenance (`GAP-BRD-001`, `GAP-BRD-002`)
- Frontend hosting, Supabase region/tier, email & anti-bot providers (`GAP-TEC-001`–`006`)
- Future payment use cases, provider, currency, tax, & refund policy (`GAP-PAY-001`–`006`)

---

## 9. Assumptions & Unresolved Questions

### 9.1 Key Assumptions
| ID | Assumption | Impact if False |
| :--- | :--- | :--- |
| `ASM-01` | NLC operates under the parent brand "Narayana Logistics & Construction" as depicted in the emblem PNG. | Brand headers, legal notices, domain, and SEO metadata must be updated prior to Phase 2. |
| `ASM-02` | Public visitors do not need to log in to view services/projects or submit enquiries in MVP. | Adds auth UX, account verification, password reset, and user-facing RLS complexity to MVP. |
| `ASM-03` | Internal staff count is small-to-medium and can manage enquiries via a lightweight built-in `/admin` console without full third-party CRM integration in MVP. | May shift enquiry destination to CRM webhook sync rather than custom inbox workflows. |
| `ASM-04` | Existing `.mp4` videos are placeholder/candidate hero media pending licensing verification and optimization. | Must be replaced with original NLC footage or licensed stock before launch. |
| `ASM-05` | Initial platform language is English. | Multi-language requires i18n routing and translated schema columns/tables. |
| `ASM-06` | Payment processing will remain disabled in MVP until a provider and commercial policy are approved. | If immediate payments are required at launch, Phase 11 must be pulled forward after `GAP-PAY-*` sign-off. |

### 9.2 Unresolved Questions (Summary)
1. What is the exact registered legal entity name and operating country/jurisdiction? (`GAP-BIZ-001`, `GAP-BIZ-003`)
2. Are `42926-434300944.mp4` (contains GPS `+21.3159+105.6229`) and `download.mp4` legally licensed for commercial use by NLC? (`GAP-BRD-002`)
3. Does NLC own its fleet/construction equipment, lease/partner, or both—and should availability status be shown publicly? (`GAP-LOG-002`, `GAP-CON-003`)
4. Is shipment tracking required in MVP/Phase 2, and where would live status data originate? (`GAP-LOG-003`)
5. Which enquiry notification channels are required (Email, WhatsApp Business, SMS, CRM)? (`GAP-FUN-002`)
6. Will payment integration eventually serve Logistics, Construction, or both (deposits, invoices, consultation fees)? (`GAP-PAY-001`)

---

## 10. Glossary

| Term | Definition |
| :--- | :--- |
| **NLC** | Project/parent brand name (`Narayana Logistics & Construction` as evidenced on the brand emblem asset). |
| **Division** | An independent business vertical operating under NLC — specifically `Logistics` or `Construction`. |
| **MVP** | Minimum Viable Product — baseline release delivering core value with approved `P0` features. |
| **PRD / TRD** | Product Requirements Document (what/why) / Technical Requirements Document (how/architecture). |
| **RLS** | Row Level Security — PostgreSQL database policy mechanism in Supabase enforcing per-row access control. |
| **RBAC** | Role-Based Access Control — assigning permissions to roles (`admin`, `content_manager`, `sales_rep`) rather than individuals. |
| **Edge Function** | Serverless Deno/TypeScript function hosted on Supabase executing privileged, secret-backed, or webhook logic. |
| **Provider-Independent Adapter** | Software interface pattern isolating business code from any specific payment gateway (`TBD`). |
| **Idempotency** | Guarantee that repeating the same request/webhook event produces the same state change exactly once. |
| **RFQ / RFP / BOQ** | Request for Quotation / Request for Proposal / Bill of Quantities — commercial procurement documents common in Logistics & Construction. |
| **HSE** | Health, Safety, and Environment — compliance and safety standards in construction and heavy logistics. |
| **WCAG 2.1 AA** | Web Content Accessibility Guidelines Level AA — international standard for accessible web interfaces. |
| **Core Web Vitals** | Google user-experience metrics: LCP (loading), INP (interactivity), CLS (visual stability). |
| **Scrim** | Translucent dark gradient overlay placed over imagery/video to guarantee legible foreground text contrast. |

---

## 11. Appendix A: Existing Project Asset Audit Summary

Full technical forensics (codec, bitrate, pixel format, metadata, tooling) are documented in [NLC_TRD.md §1](file:///f:/NLC/NLC_TRD.md#1-complete-project-audit-20-point-baseline).

| File Path | Observed Content | Dimensions / Duration | Size | Critical Finding |
| :--- | :--- | :--- | :--- | :--- |
| [NLC Logistics Construction Emblem.png](file:///f:/NLC/Resources/NLC%20Logistics%20Construction%20Emblem.png) | Brand emblem reading **"NLC / NARAYANA / LOGISTICS & CONSTRUCTION"** with white container truck, yellow excavator/loader, tower crane, curved black road, gold arc | `1536 × 1024` px | `1.56 MiB` | `Format24bppRgb` (no transparency / opaque white background); no SVG vector master, dark-mode logo, or favicon variant. |
| [42926-434300944.mp4](file:///f:/NLC/Resources/42926-434300944.mp4) | Aerial drone footage of active reinforced-concrete construction slab with rebar, scaffolding, concrete pump & workers | `1920 × 1080`, `16.35 s` | `40.66 MiB` | **Critical web blocker:** `20.86 Mbps` bitrate; embedded DJI handler & GPS metadata (`+21.3159+105.6229`); requires licensing confirmation, metadata stripping, re-encoding, and dark scrim grading. |
| [download.mp4](file:///f:/NLC/Resources/download.mp4) | Golden-hour shot of white semi-truck hauling blue shipping container through port cranes corridor | `1920 × 1080`, `5.17 s` | `1.23 MiB` | Matches emblem truck visually; generic filename; `yuvj420p` format tag mismatch; short 5.17 s loop; requires licensing check & re-encoding to `yuv420p` + WebM + poster. |

*End of Document — NLC_PRD.md v1.0.0*
