# [pro]phet

*Predict. Compete. Brag.*

Private prediction market for friends (Polymarket-inspired, virtual currency only).

## Tech Stack

- Next.js 14 (App Router), TypeScript, Tailwind CSS
- PostgreSQL, Prisma, NextAuth.js (Credentials + JWT)
- SWR, Zod

## Quick Start (Docker)

```bash
# Start app + database
docker compose up --build

# App: http://localhost:3000
# Seed creates admin: admin@prophet.local / admin123
```

## Local Development

```bash
# 1. Start database only
docker compose up db -d

# 2. Copy env and install
cp .env.example .env.local
npm install   # or pnpm install

# 3. Migrate and seed
npm run db:migrate
npm run db:seed

# 4. Run dev server
npm run dev
```

## Project Structure

See `prophet-mvp-architecture.md` for full schema, API routes, and feature specs.
See `AGENTS.md` for build phases and verification steps.
