# CLAUDE.md — Prophet

## Project Overview

Prophet is a private prediction market app (Polymarket-inspired, virtual currency only). Users create events, place bets, compete on leaderboards, and earn achievements.

## Tech Stack

- **Framework:** Next.js 14 (App Router), TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js (Credentials + JWT)
- **Data Fetching:** SWR
- **Validation:** Zod

## Project Structure

```
src/
├── app/              # Next.js App Router pages & API routes
│   ├── api/          # REST API endpoints
│   ├── admin/        # Admin dashboard pages
│   ├── events/       # Event pages (detail, propose)
│   ├── login/        # Auth pages
│   └── register/
├── components/       # React components (layout, events, betting, etc.)
├── lib/              # Utilities (prisma, auth, validators, payout, achievements)
├── types/            # TypeScript type extensions
└── middleware.ts     # Auth middleware
prisma/
├── schema.prisma     # Database schema
└── seed.ts           # Seed script
```

## Common Commands

```bash
npm run dev              # Start dev server
npm run build            # Production build
npm run lint             # ESLint
npm run db:generate      # Prisma generate client
npm run db:migrate       # Run migrations (dev)
npm run db:migrate:deploy # Run migrations (prod)
npm run db:seed          # Seed database (tsx prisma/seed.ts)
npm run db:studio        # Prisma Studio GUI
```

## Key Conventions

- Path alias: `@/*` maps to `./src/*`
- API routes use Next.js Route Handlers (`route.ts`)
- Auth config lives in `src/lib/auth.ts`
- Prisma client singleton in `src/lib/prisma.ts`
- Input validation schemas in `src/lib/validators.ts`
- Docker Compose provides PostgreSQL (`docker compose up db -d` for local dev)

## Architecture Reference

See `prophet-mvp-architecture.md` for the full schema, API routes, and feature specs.
See `AGENTS.md` for build phases and verification steps.
