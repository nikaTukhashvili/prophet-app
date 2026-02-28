# [pro]phet – Deploy to Vercel + Neon

## Prerequisites

- GitHub (or GitLab) account
- [Vercel](https://vercel.com) account
- [Neon](https://neon.tech) account (PostgreSQL)

## 1. Neon (Database)

1. Create a new project at [console.neon.tech](https://console.neon.tech).
2. Copy the **connection string** (e.g. `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`).
3. Keep this for the next step.

## 2. Vercel (App)

1. Push the repo to GitHub (if not already).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. **Framework preset:** Next.js (auto-detected).
4. **Root directory:** leave default.
5. **Environment variables** (add before deploying):

   | Name              | Value                    |
   |-------------------|--------------------------|
   | `DATABASE_URL`    | Your Neon connection string |
   | `NEXTAUTH_SECRET` | Generate: `openssl rand -base64 32` |
   | `NEXTAUTH_URL`    | `https://your-app.vercel.app` (update after first deploy) |

6. Deploy. After the first deploy, set `NEXTAUTH_URL` to the real URL (e.g. `https://prophet-xxx.vercel.app`) and redeploy if needed.

## 3. Run migrations and seed

After the first deploy, run migrations and seed against the Neon database.

**Option A – from your machine**

```bash
# Set DATABASE_URL to your Neon connection string (same as in Vercel)
export DATABASE_URL="postgresql://..."
npx prisma migrate deploy
npx pnpm db:seed
# or: npx tsx prisma/seed.ts
```

**Option B – Vercel build command**

You can run migrations in the build step by adding to `package.json`:

```json
"build": "prisma migrate deploy && next build"
```

Then run the seed once manually (Option A) or via a one-off script/CI step.

## 4. Smoke test

After deploy and seed:

- [ ] Open the app URL; home page loads.
- [ ] Register a new user; first user becomes admin.
- [ ] Log in.
- [ ] View leaderboard, achievements, profile.
- [ ] Propose an event (admin can approve from Admin → Events).
- [ ] Place a bet on an active event.
- [ ] (Admin) Resolve an event; check payouts and notifications.
- [ ] Comment on an event; check reply notification.
- [ ] (Own profile) Buy points; check balance and rating note.

## 5. Optional: custom domain

In Vercel: Project → Settings → Domains. Add your domain and set `NEXTAUTH_URL` to that URL.

## Troubleshooting

- **DB connection errors:** Ensure `DATABASE_URL` in Vercel matches Neon (with `?sslmode=require` if required).
- **Auth redirect issues:** `NEXTAUTH_URL` must match the app URL exactly (no trailing slash).
- **Prisma in build:** If you use `prisma migrate deploy` in `build`, ensure `DATABASE_URL` is available at build time in Vercel (it is by default for serverless).
