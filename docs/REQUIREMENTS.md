# UMKHL Website: Software Requirements Specification

## Context
UMKHL Pvt. Ltd. is developing the **Mewa Khola Hydroelectric Project (MeKHP)**, a 50 MW run-of-river plant in Taplejung, Nepal. Its current website (see the reference screenshot) has the right content but looks dated and inconsistent. It has uneven spacing, placeholder progress labels ("PROGRESS TITLE"), mismatched partner logos, and spam posts in the news section ("cw-check", casino ads), which shows there is no content moderation.

This document sets out the requirements for a rebuilt informational website using **Next.js (full stack, App Router) + PostgreSQL**. The site should be clean, minimal, modern and recognisably UMKHL, and staff should be able to update it through an admin panel without touching code.

---

## 1. Project Overview

| Item | Detail |
|---|---|
| Client | UMKHL Pvt. Ltd. |
| Project showcased | Mewa Khola Hydroelectric Project (MeKHP) |
| Website type | Corporate / informational, with a CMS-style admin panel |
| Primary audience | Investors & shareholders, banks, government bodies, contractors, job seekers, local community, media |
| Primary goals | Build credibility, report project progress transparently, publish news & notices, recruit, provide contact channels |
| Languages | English (Phase 1); Nepali (Phase 2, the i18n structure must be ready from day 1) |

### 1.1 Reference data (taken from the current site)
- **Tagline:** "We Believe In Clean Renewable Energy"
- **About:** Mewa Khola Hydroelectric Project (MeKHP) is a run-of-River (RoR) type project with an installed capacity of **50 MW** using a design discharge of **33.0 m³/sec** and gross head **198.78 m**, located in **Taplejung district, Province 1 (Koshi Province)** (previously Mechi zone in the Eastern Development Region) of Nepal. The district is bordered by India in the east and north, Sankhuwasabha in the west, and Panchthar and Terhathum in the south.
- **Salient features:** Power Capacity: 50 MW · 132 kV transmission line · Run-of-river (RoR) type
- **Project progress:** three tracked components (currently 50%, 80%, 60%). The real component names must be supplied (for example Headworks, Headrace Tunnel, Powerhouse, Transmission Line).
- **Banking partners (5):** Citizens Bank International, State Bank of India (SBI Nepal), Sanima Bank, Nepal Bank (emblem logo) and one more (red/blue swoosh logo). The client must confirm exact names and supply vector logos.
- **Contracting partners (3):** TRC, SAI (South Asian Infrastructure), TSC. Full names are to be confirmed.
- **Contact:** Email contact@umkhl.com · Phone +977-985-1062550 · Address: Anamnagar, Kathmandu, Nepal
- **Footer:** © UMKHL Pvt. Ltd. All Rights Reserved.
- **Imagery available:** dam/weir site with river, construction pits, tunnel interior with workers, concrete structures.

> ⚠️ The three current "Latest News" posts are spam and **must not be migrated**.

---

## 2. Design Requirements (UI/UX)

### 2.1 Design principles
1. **Clean & minimal:** generous white space, one idea per section, no clutter, no decorative borders.
2. **Distinct:** a "water + energy" identity. Thin flowing line motifs drawn from the logo's wave, and the red accent from the logo's lightning bolt used sparingly.
3. **Modern:** large confident type, subtle motion, rounded-but-not-bubbly surfaces (8–12 px radius), real photography over stock.
4. **Data-forward:** project numbers (50 MW, 198.78 m head, 33 m³/s) are treated as hero elements.

### 2.2 Visual system
| Token | Value | Use |
|---|---|---|
| `--primary` | Deep river navy `#0B1F4B` | Header text, footer, headings |
| `--secondary` | Glacier blue `#1E6FD9` | Links, buttons, progress fill |
| `--accent` | Energy red `#D7263D` (from logo) | Small highlights, active states only (≤5% of the UI) |
| `--surface` | `#F6F8FB` | Alternating section background |
| `--text` | `#1A1F2C` / muted `#5B6475` | Body / secondary text |
| Dark mode | Optional (Phase 2) | Tokens defined as CSS variables |

- **Typography:** *Plus Jakarta Sans* or *Manrope* for headings, *Inter* for body (served with `next/font`). Scale: 56/40/28/20/16/14 px. Line-height 1.6 for body text.
- **Grid:** 12-column grid, 1200 px max container, 8 px spacing scale, 96–120 px vertical section padding on desktop and 64 px on mobile.
- **Section headings:** replace the current "| Title" bar with a small uppercase eyebrow label (e.g. `ABOUT US`) plus a large heading, left-aligned on content sections.
- **Iconography:** Lucide icons, 1.5 px stroke.
- **Imagery:** a consistent cool-toned grade, with a dark gradient overlay on the hero for legibility. Next/Image with WebP/AVIF and blur placeholders.
- **Motion:** fade-up on scroll (Framer Motion), count-up on statistics, animated progress bars on first view. Must respect `prefers-reduced-motion`.

### 2.3 Responsiveness & accessibility
- Breakpoints: 360, 768, 1024, 1280 px. Mobile-first.
- WCAG 2.1 AA: contrast ≥ 4.5:1, keyboard navigable, visible focus rings, alt text on every image, semantic landmarks, skip-to-content link.
- Lighthouse targets: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.

---

## 3. Site Map

```
/                       Home
/about                  About Us (overview)
  /about/company        Company profile, vision, mission
  /about/team           Our Team (Board of Directors, Management Team, Technical Team)
/project                Project & Salient Features (technical data)
/progress               Project Progress (detailed, with timeline)
/partners               Banking & Contracting Partners
/news                   News & Notices (list, filter by category)
  /news/[slug]          Article detail
/gallery                Photo / video gallery (albums)
/career                 Vacancies
  /career/[slug]        Vacancy detail + application form
/downloads              Reports, notices, company profile PDF
/contact                Contact form, map, details
/search                 Site search results
/admin/*                Protected admin panel
```

Header nav: **Home · About ▾ · Project · Progress · News · Career · Contact** plus a search icon and a "Company Profile" download button.

---

## 4. Page Requirements

### 4.1 Global header
- Logo on the left. Nav centred or right-aligned. Sticky; transparent over the hero, then a white background with a soft shadow on scroll.
- The active page is indicated by a 2 px accent underline.
- "About" dropdown: Company Profile, Board of Directors, Management Team.
- Search icon opens a full-width overlay that searches news, pages and vacancies.
- Mobile: hamburger menu opens a full-screen slide-in menu.

### 4.2 Home page
1. **Hero:** full-viewport image or short muted video loop of the headworks site. Headline "We Believe In Clean Renewable Energy", a one-line subheading ("Powering Nepal with the 50 MW Mewa Khola Hydroelectric Project"), and two CTAs: **Explore the Project** (primary) and **Contact Us** (ghost). Scroll cue at the bottom.
2. **Key stats strip:** four count-up figures: **50 MW** Installed Capacity · **198.78 m** Gross Head · **33.0 m³/s** Design Discharge · **132 kV** Transmission Line.
3. **About / Who We Are:** two columns, with the about text on the left and an image mosaic (2×2, rounded, with the logo badge) on the right. "Know More" leads to `/about`.
4. **Salient features:** tunnel image on the left; on the right, checklist-style feature cards with icons (Power capacity, Transmission line, RoR type, Location). "View Technical Details" leads to `/project`.
5. **Project progress:** dark navy band with 3–5 **named** components (e.g. Headworks 50%, Headrace Tunnel 80%, Powerhouse 60%). Each shows an animated bar, the percentage and a "last updated" date. Links to `/progress`.
6. **Banking partners:** grayscale logo row that turns to colour on hover, all logos the same height, with an auto-scrolling marquee on mobile.
7. **Contracting partners:** same treatment as banking partners.
8. **Latest news:** three most recent published posts as cards (cover image, category chip, title, two-line excerpt, date, "Read more"). "View all news" link.
9. **CTA band:** "Interested in partnering or investing?" with a Contact button.

### 4.3 About pages
- **Company profile:** introduction, vision, mission, core values (icon cards), history timeline (key milestones such as licence, financial closure, construction start, expected COD).
- **Board / Management:** grid of profile cards (photo, name, designation). Clicking a card opens a modal with a short bio.

### 4.4 Project page
- Overview text plus a location map (embedded map or a stylised Nepal → Taplejung SVG).
- **Salient features table** grouped by: General (name, type, location, river), Hydrology (catchment area, design discharge), Headworks (weir type, dimensions), Waterways (headrace tunnel length, surge tank, penstock), Powerhouse (type, turbines, units), Generation (installed capacity, annual energy), Transmission (132 kV line, length, substation). All values are editable from the admin panel.
- Downloadable project brochure PDF.

### 4.5 Progress page
- Overall project completion (a radial gauge).
- Component-wise progress bars with descriptions and the last-updated date.
- Milestone timeline (completed, in progress, upcoming).
- Monthly progress photo updates linked to gallery albums.

### 4.6 Partners page
- Two sections: Banking (consortium lead marked) and Contracting (scope of work per contractor). Each logo card shows the name and an optional website link.

### 4.7 News & notices
- Listing: category filter (News, Notice, Press Release, CSR), search, pagination (9 per page).
- Detail: cover image, title, date, category, rich-text body, image gallery, attachments, share buttons, related posts.
- Only **published** posts are visible. Drafts and scheduled posts are hidden.

### 4.8 Gallery
- Album grid, then a masonry photo view with a lightbox (keyboard and swipe). YouTube video embeds supported.

### 4.9 Career
- Vacancy list (title, department, location, type, deadline) with expired vacancies auto-hidden or marked "Closed".
- Detail page plus an application form: name, email, phone, cover letter, CV upload (PDF/DOC, ≤ 5 MB).
- "No openings" empty state with an option to submit a general CV.

### 4.10 Downloads
- Table/list of documents (annual reports, notices, company profile) with category, date, file size and a download button.

### 4.11 Contact
- Contact cards for address, phone (tel: link) and email (mailto: link).
- Contact form: name, email, phone (optional), subject, message. Validated client- and server-side.
- Embedded map of Anamnagar, Kathmandu, plus an optional site-office address.
- Success toast, with the submission stored in the DB and emailed to admin.

### 4.12 Footer
- Navy background with four columns: logo + short blurb + social links | Quick Links (Home, About, News, Career, Company Profile) | Project (Overview, Progress, Gallery, Downloads) | Contact details.
- Bottom bar: © {current year} UMKHL Pvt. Ltd. · Privacy Policy · Terms.

### 4.13 System pages
- Custom 404 and 500 pages, loading skeletons, empty states for every list.

---

## 5. Admin Panel (CMS) Requirements

### 5.1 Authentication & roles
- Email + password login (Auth.js / NextAuth credentials provider, bcrypt hashing), password reset by email, session timeout.
- Roles: **Super Admin** (all, including user management), **Editor** (content), **HR** (careers and applications only).

### 5.2 Modules
| Module | Capabilities |
|---|---|
| Dashboard | Counts (new messages, applications, published posts), quick links |
| Site Settings | Logo, contact info, social links, hero content, SEO defaults |
| Pages | Edit About / Vision / Mission / History content (rich text) |
| Stats & Features | CRUD for key stats and salient features table rows |
| Progress | CRUD components (name, %, description, order), milestones, auto "last updated" |
| Partners | CRUD with type (Bank / Contractor), logo upload, URL, sort order, active flag |
| Team | Board & management members with photo, bio, order |
| News | Rich-text editor (Tiptap), cover image, category, tags, status (Draft / Published / Scheduled), SEO fields |
| Gallery | Albums, bulk image upload, captions, video URLs |
| Careers | Vacancies CRUD; view, filter and export applications (CSV); download CVs; mark status |
| Downloads | Upload documents with category |
| Inbox | Contact messages with read/unread state, reply via mailto, archive |
| Users | Super Admin manages admin users & roles |

### 5.3 Anti-spam & moderation (addresses the current spam problem)
- No public post creation. Only authenticated Editors can publish.
- Public forms protected by **Cloudflare Turnstile** or hCaptcha, a honeypot field and rate limiting (e.g. 5 requests per 10 minutes per IP).
- Audit log of who created, edited or published content.

---

## 6. Technical Requirements

### 6.1 Stack
| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, Server Components, Server Actions, TypeScript) |
| Styling | Tailwind CSS + shadcn/ui (Radix primitives) |
| Animation | Framer Motion |
| Database | PostgreSQL 16 |
| ORM | Prisma (migrations + seed script) |
| Auth | Auth.js (NextAuth v5) |
| Validation | Zod (shared between client and server) |
| Forms | React Hook Form |
| Rich text | Tiptap editor, sanitised HTML output (DOMPurify) |
| File storage | S3-compatible object storage (AWS S3 / Cloudflare R2), or local `/uploads` in dev |
| Email | Nodemailer (SMTP) or Resend |
| Hosting | Vercel / VPS (Docker) + managed Postgres (Neon / Supabase / RDS) |

### 6.2 Database schema (core tables)
- `User` (id, name, email, passwordHash, role, createdAt)
- `SiteSetting` (key, value JSON)
- `Page` (slug, title, content, seoTitle, seoDescription)
- `Stat` (label, value, unit, icon, order)
- `SalientFeature` (group, parameter, value, unit, order)
- `ProgressItem` (name, percentage 0–100, description, order, updatedAt)
- `Milestone` (title, date, status, description)
- `Partner` (name, type BANK|CONTRACTOR, logoUrl, website, isLead, order, active)
- `TeamMember` (name, designation, group BOARD|MANAGEMENT, photoUrl, bio, order)
- `Post` (title, slug unique, excerpt, content, coverUrl, categoryId, status, publishedAt, authorId, seo fields)
- `Category` (name, slug)
- `Album` / `Media` (albumId, url, caption, type IMAGE|VIDEO, order)
- `Vacancy` (title, slug, department, location, type, description, deadline, status)
- `Application` (vacancyId nullable, name, email, phone, coverLetter, cvUrl, status, createdAt)
- `Document` (title, category, fileUrl, size, publishedAt)
- `ContactMessage` (name, email, phone, subject, message, isRead, createdAt)
- `AuditLog` (userId, action, entity, entityId, timestamp)

### 6.3 Rendering & performance
- Public pages use Server Components with **ISR / on-demand revalidation** (`revalidateTag`) whenever admin content changes.
- Images go through `next/image` with remote patterns for the storage bucket.
- Fonts via `next/font`. No layout shift (CLS < 0.1). LCP < 2.5 s on 4G.

### 6.4 SEO
- Per-page metadata through the `generateMetadata` API, Open Graph and Twitter cards, canonical URLs.
- `sitemap.xml` and `robots.txt` generated dynamically. `/admin` is disallowed.
- JSON-LD: `Organization`, `NewsArticle`, `JobPosting`, `BreadcrumbList`.

### 6.5 Security
- HTTPS, secure HTTP-only cookies, CSRF protection (built into Server Actions), security headers (CSP, HSTS, X-Frame-Options).
- File uploads: MIME and extension whitelist, size limits, randomised filenames, stored outside the public web root.
- Sanitise all rich-text HTML. Parameterised queries through Prisma.
- Admin routes protected in middleware with role checks on every Server Action.

### 6.6 Other non-functional requirements
- Analytics: Google Analytics 4 or Plausible, with a cookie consent banner.
- Daily automated DB backups with 30-day retention.
- Error monitoring (Sentry).
- Environment configuration via `.env` (`DATABASE_URL`, `AUTH_SECRET`, `SMTP_*`, `S3_*`, `TURNSTILE_*`).
- Browser support: latest two versions of Chrome, Edge, Firefox and Safari; iOS Safari and Android Chrome.

---

## 7. Suggested Folder Structure
```
app/
  (site)/            layout + public pages (home, about, project, progress, news, ...)
  admin/             protected admin panel
  api/               route handlers (uploads, auth)
components/
  ui/                shadcn primitives
  sections/          Hero, StatsStrip, AboutSection, FeaturesSection, ProgressSection, PartnerStrip, NewsGrid, CTA
  layout/            Header, Footer, MobileNav, SearchOverlay
lib/                 prisma.ts, auth.ts, validations/, mail.ts, storage.ts
prisma/              schema.prisma, seed.ts (seeded with the reference data in §1.1)
public/              logo, static images
```

---

## 8. Content the Client Must Provide
- [ ] Vector logo (SVG) and brand colours, if they differ from the logo
- [ ] Real names for the progress components and the current percentages
- [ ] Full salient features data sheet
- [ ] Confirmed names and SVG logos of all bank and contractor partners
- [ ] Vision, mission, history milestones, board and management bios with photos
- [ ] High-resolution site photographs and drone video (optional)
- [ ] Company profile PDF, reports and notices
- [ ] Social media links, Google Maps location, privacy policy text

---

## 9. Delivery Phases
1. **Phase 1 (MVP):** design system, all public pages, admin for Settings / Progress / Partners / News / Contact inbox, seed data, deployment.
2. **Phase 2:** Careers with applications, Gallery, Downloads, Team, search, audit log.
3. **Phase 3:** Nepali language (next-intl), dark mode, newsletter, live generation stats once the plant is operational.

## 10. Acceptance Criteria / Verification
- Every page in §3 renders correctly at 360 / 768 / 1280 px with no horizontal scroll.
- Admin can change a progress percentage, and the home and progress pages reflect it without a redeploy.
- Contact and career forms reject spam (captcha, honeypot, rate limit) and send email notifications.
- No draft or unpublished post is reachable publicly.
- Lighthouse scores meet §2.3. axe-core reports no critical accessibility issues.
- `prisma migrate deploy` plus the seed script produce a fully populated demo site from the reference data.
