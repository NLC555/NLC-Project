# NLC — Requirement Gap Analysis & Decision Register

| Field | Value |
| :--- | :--- |
| **Document ID** | `NLC-GAP-001` |
| **Document Title** | NLC Unified Corporate & Business Platform — Requirement Gap Analysis & Pending Approvals |
| **Version** | `1.0.0` |
| **Status** | Active Action Register — Pending Stakeholder Input |
| **Created / Audited Date** | 2026-12-27 |
| **Companion Documents** | [NLC_PRD.md](file:///f:/NLC/NLC_PRD.md) · [NLC_TRD.md](file:///f:/NLC/NLC_TRD.md) |
| **Purpose** | Single source of truth tracking every missing business requirement, unverified asset, unresolved technical choice, and decision awaiting NLC business-owner sign-off. |

> [!WARNING]
> **Why This Document Exists**
> An audit of `f:\NLC` revealed a greenfield workspace containing **only three raw media assets** (no code, copy, catalogs, legal details, or infrastructure configs). Rather than fabricating company services, projects, legal registrations, or payment gateway choices, every unresolved item is explicitly logged below with its **blocking phase**, **owner**, and **risk impact**.

---

## 1. Readiness Summary Dashboard

| Category | ID Prefix | Total Items | Blocks MVP / Launch | Blocks Phase 2 | Deferred (Future / Payments) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Business & Legal Entity | `GAP-BIZ-*` | 8 | 7 | 1 | 0 |
| Logistics Division Requirements | `GAP-LOG-*` | 7 | 3 | 3 | 1 |
| Construction Division Requirements | `GAP-CON-*` | 7 | 4 | 3 | 0 |
| Brand, Content & Media Assets | `GAP-BRD-*` | 7 | 5 | 1 | 1 |
| Functional & Admin Workflows | `GAP-FUN-*` | 5 | 2 | 2 | 1 |
| Technical & Infrastructure Choices | `GAP-TEC-*` | 6 | 6 | 0 | 0 |
| Security, Privacy & Compliance | `GAP-SEC-*` | 5 | 4 | 1 | 0 |
| Future Payment Integration | `GAP-PAY-*` | 6 | 0 | 0 | 6 |
| **Total Tracked Gaps** | — | **51** | **31** | **11** | **9** |

---

## 2. Decision Dependency Flow

```mermaid
flowchart TD
    BIZ["GAP-BIZ: Legal Name, Offices, Jurisdiction & Contacts"] --> SEC["GAP-SEC: Privacy Law, Retention & Legal Pages"]
    BIZ --> BRD["GAP-BRD: SVG Logo Suite, Licensed Media & Copy"]
    TEC["GAP-TEC: Framework, Host, Supabase Region & Domain"] --> P1["TRD Phase 1: Foundation & CI/CD"]
    BRD --> P2["TRD Phase 2: Brand & UI/UX System"]
    LOG["GAP-LOG: Services, Fleet Ownership & Quote Fields"] --> P4["TRD Phase 4: Logistics Division"]
    CON["GAP-CON: Services, Real Projects & Equipment"] --> P5["TRD Phase 5: Construction Division"]
    FUN["GAP-FUN: Staff Roles, Notifications & Status Flow"] --> P7["TRD Phase 7: Admin Console"]
    SEC --> P9["TRD Phase 9 & 10: Security QA & Launch"]
    PAY["GAP-PAY: Use Cases, Provider, Tax & Refund Rules"] --> P11["TRD Phase 11: Future Payments (Deferred)"]
```

---

## 3. Business & Legal Entity Gaps (`GAP-BIZ-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-BIZ-001` | Official legal entity name | Emblem PNG reads **"NARAYANA LOGISTICS & CONSTRUCTION"**. | Confirm exact registered name (e.g., Pvt. Ltd. / LLP / Corp / sole proprietorship) and display wording. | Phase 2, 3, Launch | **Critical** | Business Owner |
| `GAP-BIZ-002` | Corporate registration & tax IDs | Absent from workspace. | Supply registration numbers, tax IDs (e.g., GST/CIN or regional equivalents) for footer/legal/future invoices. | Launch | **High** | Business Owner / Legal |
| `GAP-BIZ-003` | Operating country & legal jurisdiction | Drone video embeds Vietnam GPS (`+21.3159+105.6229`), likely stock footage; name suggests South Asia origin — unconfirmed. | Confirm primary country, state/province, and governing legal jurisdiction. | Phase 6, 9, Launch | **Critical** | Business Owner |
| `GAP-BIZ-004` | Registered & branch office addresses | Absent. | Supply verified address(es) and map coordinates (if map embed wanted) for `/contact` & footer. | Phase 3, Launch | **High** | Business Owner |
| `GAP-BIZ-005` | Verified contact channels per division | Absent. | Confirm general, Logistics, and Construction email addresses, phone numbers, and WhatsApp Business number (if any). | Phase 3, 6, Launch | **Critical** | Business Owner |
| `GAP-BIZ-006` | Operating hours & SLA messaging | Absent. | Confirm business hours, timezone, and response-time statement shown after form submission (e.g., "within X business hours"). | Phase 3, Launch | **Medium** | Business Owner |
| `GAP-BIZ-007` | Founding history, leadership & verified stats | Absent. | Decide whether `/about` includes leadership bios, milestones, years of experience, or KPI counters (*zero invented numbers allowed*). | Phase 3 / Phase 2 | **Medium** | Business Owner |
| `GAP-BIZ-008` | Primary target markets & customer segments | Broad commercial positioning only. | Specify domestic vs. international focus, key industries served, and business KPIs/conversion goals. | Phase 2, SEO | **High** | Business Owner |

---

## 4. Logistics Division Requirement Gaps (`GAP-LOG-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-LOG-001` | Final Logistics services catalog | Only generic category prompt ("transportation, freight, fleet, logistics"). | Provide approved list of services, categories, descriptions, specs, and target slugs. | Phase 4 (`FR-LOG-002/003`) | **Critical** | Logistics Lead |
| `GAP-LOG-002` | Fleet ownership & public showcase details | No fleet list in workspace. | Confirm whether vehicles are owned, leased, or partner-operated; supply approved specs, counts (optional), and photos. | Phase 4 (`FR-LOG-004`) | **High** | Logistics Lead |
| `GAP-LOG-003` | Shipment tracking requirement & data source | Listed as "if required" in brief. | Decide: (a) Exclude, (b) Manual status lookup in Admin, or (c) Integrate external GPS/TMS/ERP API. | Phase 2+ / P2 (`FR-LOG-008`) | **Medium** | Logistics Lead / Tech |
| `GAP-LOG-004` | Required enquiry & quote form fields | Proposed generic route/cargo fields. | Confirm mandatory vs. optional fields (origin/dest, weight, dimensions, hazardous flag, incoterms, frequency, target date). | Phase 4, 6 (`FR-LOG-005/006`) | **High** | Logistics Sales |
| `GAP-LOG-005` | Cargo types & restrictions | Absent. | Clarify handled vs. excluded cargo (e.g., cold chain, hazmat, oversized, container FCL/LCL). | Phase 4 | **Medium** | Logistics Lead |
| `GAP-LOG-006` | Logistics licenses, insurance & certifications | Absent. | Supply verified certificates/badges (or confirm omitting section). | Phase 2 (`FR-LOG-009`) | **Low–Med** | Compliance |
| `GAP-LOG-007` | Geographic coverage / route network | Absent. | Provide verified operating corridors, hubs, ports, or states/countries served. | Phase 2 (`FR-LOG-007`) | **Medium** | Logistics Lead |

---

## 5. Construction Division Requirement Gaps (`GAP-CON-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-CON-001` | Final Construction services catalog | Only generic prompt ("construction, infrastructure, engineering, projects"). | Provide approved list of construction/engineering services, categories, and scope narratives. | Phase 5 (`FR-CON-002/003`) | **Critical** | Construction Lead |
| `GAP-CON-002` | Real project portfolio & NDA clearance | No project data or photos exist. | Supply verified Completed & Ongoing projects (title, status, sector, safe public location, dates, metrics, client NDA permission, photos). | Phase 5 (`FR-CON-004/005`) | **Critical** | Construction Lead |
| `GAP-CON-003` | Equipment showcase inventory | Emblem illustrates excavator, loader, crane — no verified inventory. | Confirm actual machinery/plant list, owned vs. rented display policy, specs, and real photos. | Phase 5 (`FR-CON-006`) | **High** | Construction Lead |
| `GAP-CON-004` | HSE standards, licenses & pre-qualification certs | Absent. | Supply verified contractor grades, ISO/safety certs, or HSE policy PDFs (if publicly shareable). | Phase 2 (`FR-CON-010`) | **Medium** | Compliance / HSE |
| `GAP-CON-005` | Consultation & project enquiry fields | Proposed scheduling preference window. | Confirm required inputs (project type, built-up area, budget bands, site location, preferred call/visit mode). | Phase 5, 6 (`FR-CON-007/008`) | **High** | Construction Sales |
| `GAP-CON-006` | RFP / BOQ / Drawing attachment types | Private bucket planned. | Confirm accepted file formats (e.g., PDF, XLSX, DOCX, CAD/DWG?) and max size per file. | Phase 6 (`FR-CON-009`) | **Medium** | Construction Sales / Tech |
| `GAP-CON-007` | Project status taxonomy & public metrics | Proposed `completed` / `ongoing` / `upcoming`. | Confirm whether `upcoming` projects should be public and which metrics (e.g., area, duration, capacity) may be disclosed. | Phase 5 (`FR-CON-004`) | **Low–Med** | Construction Lead |

---

## 6. Brand, Content & Media Asset Gaps (`GAP-BRD-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-BRD-001` | Vector logo master & dark/monogram variants | Only opaque white-bg PNG (`1536×1024`, `Format24bppRgb`). | Commission/provide transparent SVG vector emblem, simplified compact header monogram, dark-mode variant, and favicon pack. | Phase 2, 3 | **Critical** | Brand / Designer |
| `GAP-BRD-002` | Commercial licensing & provenance of existing MP4s | `42926-434300944.mp4` (`40.66 MiB`, DJI tag, Vietnam GPS) & `download.mp4` (generic name, stylized port shot). | Verify commercial rights/source for both videos. If unlicensed or unrepresentative, replace with original NLC footage or licensed stock. | Phase 2, Launch | **Critical** | Business Owner / Legal |
| `GAP-BRD-003` | Video optimization & audio/loop policy | `42926` is `20.86 Mbps`; `download` is `5.17 s` `yuvj420p`; neither has audio. | Approve transcoding target (`≤5 MB` WebM+MP4, stripped metadata, poster WebP, dark scrim grade) and silent autoplay policy. | Phase 2 | **High** | Designer / Frontend |
| `GAP-BRD-004` | Final typography pairing & font licenses | Proposed geometric sans + clean corporate sans (`PRD §6.4`). | Approve exact font families (open-source Google Fonts self-hosted via `next/font` vs. paid commercial web license). | Phase 2 | **Medium** | Brand / Designer |
| `GAP-BRD-005` | Production website copywriting & brochures | Zero copy exists. | Assign copywriter/owner for all division narratives, headlines, FAQs, About text, and optional downloadable PDF brochures. | Phase 3–5, Launch | **Critical** | Business Owner / Content |
| `GAP-BRD-006` | Original photography for fleet, team & sites | None exist in workspace. | Confirm photo shoot vs. verified licensed stock photography for services, fleet, equipment, and projects. | Phase 4, 5 | **High** | Business Owner / Brand |
| `GAP-BRD-007` | Multi-language / localization requirement | English assumed (`ASM-05`). | Confirm if regional/secondary languages are required now or strictly future Phase 3+. | Phase 1 / Future | **Low** | Business Owner |

---

## 7. Functional & Admin Workflow Gaps (`GAP-FUN-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-FUN-001` | Internal admin roles & staff headcount | Proposed `super_admin`, `admin`, `content_manager`, `sales_rep`. | Confirm actual role matrix, whether division scoping is needed, and initial staff emails to invite. | Phase 7 (`FR-ADM-001/008`) | **High** | Business Owner |
| `GAP-FUN-002` | Enquiry notification channels | Email proposed (`FR-SHR-004`). | Confirm channels: Email only, WhatsApp Business alerts, SMS, Slack/Teams? | Phase 6 (`FR-SHR-004`) | **Medium** | Sales / Ops |
| `GAP-FUN-003` | External CRM / ERP integration | Out-of-scope for MVP; built-in `/admin` proposed. | Confirm if leads must sync to an existing CRM (e.g., Zoho, HubSpot, Salesforce, SAP) now or later. | Phase 6 / Phase 2+ | **Medium** | Business Owner |
| `GAP-FUN-004` | Customer login / self-service portal | No public auth assumed (`ASM-02`). | Confirm whether repeat B2B clients need accounts to view past quotes, shipments, or invoices in future. | Future / Phase 3+ | **Low** | Business Owner |
| `GAP-FUN-005` | Lead & quote status workflow states | Proposed `new` → `in_review` → `contacted` → `quoted` → `won`/`closed`/`archived`. | Validate states match actual NLC sales desk workflow. | Phase 7 (`FR-ADM-003`) | **Medium** | Sales Lead |

---

## 8. Technical & Infrastructure Decision Gaps (`GAP-TEC-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-TEC-001` | Final frontend framework & package manager | Recommended **Next.js (App Router) + TS + Tailwind**; local machine has `npm` (not `pnpm`). | Approve Next.js App Router (or specify alternative) and standardize `npm` vs `pnpm`. | Phase 1 | **Critical** | Tech Lead / Owner |
| `GAP-TEC-002` | Production frontend hosting provider | GitHub does not run SSR Next.js servers. | Select **Vercel** (primary rec.) vs. **Cloudflare Pages** vs. container host (AWS/Fly/etc.) and confirm billing account. | Phase 1, 10 | **Critical** | Tech Lead / Owner |
| `GAP-TEC-003` | Supabase plan tier & cloud region | No Supabase project exists yet. | Choose primary AWS region closest to NLC users/data residency rules, plus tier (Free for dev / Pro for prod backups & PITR). | Phase 6, 10 | **Critical** | Tech Lead / Owner |
| `GAP-TEC-004` | GitHub org/repo & custom domain/DNS | No `.git` repo; domain `[TBD]`. | Provide target GitHub repository name/org, production domain (`nlc...`), staging subdomain, and DNS registrar access. | Phase 1, 10 | **Critical** | Business Owner / Tech |
| `GAP-TEC-005` | Anti-bot / CAPTCHA provider | Placeholder recommended (Turnstile / hCaptcha). | Approve privacy-friendly anti-bot provider and account setup. | Phase 6 (`FR-SHR-005`) | **High** | Tech Lead |
| `GAP-TEC-006` | Transactional email & monitoring vendors | Placeholders (`Resend`/`Postmark`/`SES`, `Sentry`). | Select email sender domain/SPF/DKIM provider and error monitoring tool. | Phase 6, 10 | **High** | Tech Lead / Owner |

---

## 9. Security, Privacy & Compliance Gaps (`GAP-SEC-*`)

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-SEC-001` | Applicable data privacy law | Jurisdiction `[TBD]` (`GAP-BIZ-003`). | Confirm governing privacy framework (e.g., India DPDP Act 2023, GDPR, CCPA, etc.) and approve legal policy text. | Phase 9, Launch | **Critical** | Legal / Owner |
| `GAP-SEC-002` | Data retention & deletion schedule | No schedule defined. | Define retention duration for enquiries, quote docs, customer attachments, and webhook/audit logs. | Phase 9, Launch | **High** | Legal / Ops |
| `GAP-SEC-003` | Attachment upload limits & virus scanning | `10 MB` proposed (`TRD §5.4`). | Approve per-file size, max files per submission, and whether server-side malware scanning is required. | Phase 6 (`FR-SHR-003`) | **High** | Tech / Security |
| `GAP-SEC-004` | Mandatory Admin MFA policy | Optional TOTP recommended. | Decide whether MFA is mandatory for `super_admin`/`admin` (recommended) or all staff. | Phase 7, 9 | **Medium** | Business Owner / Security |
| `GAP-SEC-005` | Analytics & cookie consent banner | No analytics vendor selected. | Select cookieless analytics (no banner) vs. cookie-based analytics (requires explicit consent banner). | Phase 9, Launch | **Medium** | Legal / Marketing |

---

## 10. Future Payment Integration Gaps (`GAP-PAY-*` — Deferred Until Phase 11)

> *All items below remain strictly non-blocking for MVP while `site_settings['flags.payments_enabled'] = false`.*

| Gap ID | Item Requiring Confirmation | Current State / Observation | Needed Decision | Blocks | Priority | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GAP-PAY-001` | Payment business use cases | Unconfirmed whether payments apply to Logistics, Construction, or both. | Define exact scenarios: booking deposits, freight settlements, consultation fees, milestone invoices, or none. | Phase 11 (`FR-PAY-002`) | **Future-Critical** | Business Owner / Finance |
| `GAP-PAY-002` | External payment provider selection | Strictly `[TBD]` — zero provider assumed. | Evaluate and approve provider based on operating country, fees, settlement speed, payment methods, & webhook SLA. | Phase 11 | **Future-Critical** | Business Owner / Finance |
| `GAP-PAY-003` | Currency, tax & invoicing rules | `currency_code` left ISO-4217 `[TBD]`. | Confirm supported currencies, tax calculation rules (e.g., GST/VAT), invoice numbering, and receipt PDF branding. | Phase 11 | **Future-High** | Finance / Legal |
| `GAP-PAY-004` | Refund, cancellation & dispute policy | Adapter includes optional `refundPayment()`. | Define full/partial refund eligibility, approval authority, SLA, and chargeback handling. | Phase 11 (`FR-PAY-006`) | **Future-High** | Business Owner / Legal |
| `GAP-PAY-005` | Partial / milestone payment structure | Schema supports linked quote/enquiry. | Decide if Construction requires staged milestone payment schedules (adds optional `payment_schedules` table in Phase 11). | Phase 11 | **Future-Medium** | Construction / Finance |
| `GAP-PAY-006` | Reconciliation & accounting export | `payment_reconciliation_logs` table ready. | Define settlement match cadence, exception owner, and export format (CSV / Tally / ERP / QuickBooks etc.). | Phase 11 (`FR-PAY-005`) | **Future-Medium** | Finance |

---

## 11. Consolidated Approval Sign-Off Tracker

Use this table during stakeholder discovery meetings to lock baseline decisions before engineering starts Phase 1–6.

| Milestone Gate | Required Gaps Closed | Decision Summary / Notes | Approved By | Date |
| :--- | :--- | :--- | :--- | :--- |
| **Gate A — Project Kickoff (Phase 1)** | `GAP-TEC-001`..`004` | `_Pending_` | `_Pending_` | `_YYYY-MM-DD_` |
| **Gate B — Brand & Media Lock (Phase 2)** | `GAP-BIZ-001`, `GAP-BRD-001`..`004` | `_Pending_` | `_Pending_` | `_YYYY-MM-DD_` |
| **Gate C — Division Content Lock (Phase 4–5)** | `GAP-LOG-001/002/004`, `GAP-CON-001/002/003/005`, `GAP-BRD-005/006` | `_Pending_` | `_Pending_` | `_YYYY-MM-DD_` |
| **Gate D — Backend & Admin Lock (Phase 6–7)** | `GAP-BIZ-003/005`, `GAP-FUN-001/005`, `GAP-TEC-005/006`, `GAP-SEC-003` | `_Pending_` | `_Pending_` | `_YYYY-MM-DD_` |
| **Gate E — Production Go-Live (Phase 10)** | `GAP-BIZ-002/004`, `GAP-SEC-001/002/004/005` | `_Pending_` | `_Pending_` | `_YYYY-MM-DD_` |
| **Gate F — Payment Activation (Phase 11)** | `GAP-PAY-001`..`006` | `_Deferred_` | `_Pending_` | `_YYYY-MM-DD_` |

---

## 12. Cross-Reference: Business Gaps Mapped to Technical Risks

| Risk ID (See [NLC_TRD.md §13](file:///f:/NLC/NLC_TRD.md#13-technical--delivery-risk-analysis)) | Driven By Gaps | Severity | Action Before Next Phase |
| :--- | :--- | :--- | :--- |
| `RSK-01` (Media licensing & GPS leak) | `GAP-BRD-002`, `GAP-BRD-003` | **High** | Verify licensing & strip metadata before any video enters `public-media`. |
| `RSK-02` (40.66 MiB hero video LCP failure) | `GAP-BRD-003` | **Critical** | Transcode to `≤5 MB` WebM+MP4 + poster before Phase 3/5 integration. |
| `RSK-03` (RLS / `service_role` leak) | `GAP-FUN-001`, `GAP-SEC-004` | **Critical** | Lock role matrix & enforce pgTAP tests + MFA before Phase 7 sign-off. |
| `RSK-05` (Missing real catalogs blocking build) | `GAP-LOG-001/002`, `GAP-CON-001/002/003` | **High** | Close Gate C prior to final QA; never ship fabricated placeholder content. |
| `RSK-07` (Form spam / storage abuse) | `GAP-TEC-005`, `GAP-SEC-003` | **High** | Select anti-bot vendor & upload size limits before Phase 6 Edge Function deploy. |
| `RSK-09` (Payment lock-in / security defects) | `GAP-PAY-001`..`006` | **High** | Keep `payments_enabled = false` until Gate F sign-off. |

*End of Document — NLC_REQUIREMENT_GAP_ANALYSIS.md v1.0.0*
