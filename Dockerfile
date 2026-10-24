# ── Stage 1: Base dependencies ────────────────────────────────────────────────
FROM registry.redhat.io/ubi9/nodejs-20-minimal:latest AS base

WORKDIR /app

# Copy workspace manifests first for layer caching
COPY package.json package-lock.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/server/package.json ./apps/server/

# Install all dependencies (including devDependencies for build)
RUN npm ci --workspace=apps/server --workspace=packages/shared

# ── Stage 2: Builder ──────────────────────────────────────────────────────────
FROM base AS builder

# Copy source
COPY packages/ ./packages/
COPY apps/server/ ./apps/server/

# Build shared package first, then server + Next.js
RUN npm run build --workspace=packages/shared
WORKDIR /app/apps/server
RUN npx tsc --project tsconfig.server.json
RUN npx next build web

# ── Stage 3: Production runtime ──────────────────────────────────────────────
FROM registry.redhat.io/ubi9/nodejs-20-minimal:latest AS production

ENV NODE_ENV=production
WORKDIR /app

# Create non-root user
RUN useradd -m -u 1001 appuser

# Copy only what's needed to run
COPY --from=builder --chown=appuser:appuser /app/package.json ./
COPY --from=builder --chown=appuser:appuser /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=appuser:appuser /app/packages/shared/package.json ./packages/shared/
COPY --from=builder --chown=appuser:appuser /app/apps/server/dist ./apps/server/dist
COPY --from=builder --chown=appuser:appuser /app/apps/server/web/.next ./apps/server/web/.next
COPY --from=builder --chown=appuser:appuser /app/apps/server/web/public ./apps/server/web/public
COPY --from=builder --chown=appuser:appuser /app/apps/server/package.json ./apps/server/

# Production-only install
COPY --from=builder /app/node_modules ./node_modules

USER 1001

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

CMD ["node", "apps/server/dist/src/server.js"]

# ── Stage 4: Development (used by docker-compose) ────────────────────────────
FROM base AS development

ENV NODE_ENV=development
WORKDIR /app

COPY packages/ ./packages/
COPY apps/server/ ./apps/server/

RUN npm run build --workspace=packages/shared

EXPOSE 3000

USER 1001

CMD ["npx", "tsx", "watch", "apps/server/src/server.ts"]
