# UMKHL Website

Corporate website and admin CMS for UMKHL Pvt. Ltd. and the 50 MW Mewa Khola Hydroelectric Project.
Built with Next.js 15 (App Router), PostgreSQL, Prisma 6 and Tailwind CSS 4.

## Local database

Development uses a project-local PostgreSQL 14 cluster in `.pgdata/` on port 5434 (local-only, no password). It doesn't touch the system PostgreSQL installs.

```bash
pg_ctl -D .pgdata -o "-p 5434 -k /tmp -c listen_addresses=localhost" -l .pgdata/server.log start   # start
pg_ctl -D .pgdata stop                                                                            # stop
```

It does not start automatically after a reboot, so run the start command before `npm run dev`.

## Getting started

```bash
cp .env.example .env          # then set DATABASE_URL and AUTH_SECRET
npm install
npx prisma migrate dev        # creates tables
npm run db:seed               # loads content from the old site + first admin user
npm run dev                   # http://localhost:3000
```

Admin panel: <http://localhost:3000/admin>. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`, then change the password under **My account**.

## What's included

| Public site | Admin (`/admin`) |
|---|---|
| Home, Company Profile, Board, Management | Dashboard, Inbox (contact messages) |
| Project & salient features | News & categories (Markdown editor, drafts, scheduling) |
| News & notices (filter, search, pagination) | Gallery albums (multi-photo upload, YouTube) |
| Gallery with lightbox | Downloads (PDF/Word/Excel) |
| Downloads, Contact (form + map), Search | Pages, Team, Key Stats, Salient Features, Milestones |
| Privacy policy, Terms, sitemap.xml, robots.txt | Site settings, Users & roles, audit log |

The Partners, Career and Progress pages are out of scope for this phase.

## Notes

- **Uploads** are stored in `storage/uploads/` (outside `public/`) and served from `/uploads/...`. Back this folder up together with the database, or switch `lib/storage.ts` to S3/R2 for multi-server hosting.
- **Content refresh:** public pages are cached for 5 minutes, and every admin save refreshes them immediately.
- **Spam protection:** the contact form uses a honeypot field, server-side validation and per-IP rate limiting. The rate limiter is in-memory, so it needs Redis if you run more than one instance.
- **Email:** set the `SMTP_*` variables to receive an email for each contact-form message. Without them, messages are only stored in the Inbox.
- Images in `public/images` were cropped from the old site's screenshot. Replace them with the original high-resolution photos.
