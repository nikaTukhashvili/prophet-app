# [pro]phet - Multi-stage build (Debian for Prisma/OpenSSL compatibility)
FROM node:20-slim AS base
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# Dependencies (used by migrate and builder)
FROM base AS deps
COPY package.json pnpm-lock.yaml* package-lock.json* ./
COPY prisma ./prisma
RUN if [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm install --frozen-lockfile; else npm ci || npm install; fi

# Migrate stage - runs prisma migrate + seed
FROM base AS migrate
COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml* package-lock.json* ./
COPY prisma ./prisma
COPY tsconfig.json ./
RUN npx prisma generate

# Build
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN groupadd --system --gid 1001 nodejs
RUN useradd --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
