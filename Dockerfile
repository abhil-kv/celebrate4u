
# syntax=docker/dockerfile:1

# ============================================================
# Stage 1: Base
# ============================================================
FROM node:22-bookworm-slim AS base

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1


# ============================================================
# Stage 2: Dependencies
# ============================================================
FROM base AS dependencies

# Disable Git hooks during Docker builds
ENV HUSKY=0

# Copy workspace manifests
COPY package.json package-lock.json ./

COPY packages/shared/package.json ./packages/shared/
COPY apps/server/package.json ./apps/server/

# Install build dependencies
RUN npm ci --workspace=apps/server --workspace=packages/shared


# ============================================================
# Stage 3: Builder
# ============================================================
FROM dependencies AS builder

COPY packages/ ./packages/
COPY apps/server/ ./apps/server/

# Build shared workspace
RUN npm run build --workspace=packages/shared

# Build Express backend
WORKDIR /app
RUN npx tsc --project apps/server/tsconfig.server.json

# Build Next.js frontend. NEXT_PUBLIC_* values are inlined at build time (public, not a secret).
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID
WORKDIR /app/apps/server
RUN npx next build web


# ============================================================
# Stage 4: Development (only built when targeted explicitly,
# e.g. docker-compose `target: development`)
# ============================================================
FROM dependencies AS development

ENV NODE_ENV=development
ENV PORT=3000

COPY packages/ ./packages/
COPY apps/server/ ./apps/server/

RUN npm run build --workspace=packages/shared

WORKDIR /app

EXPOSE 3000

CMD ["npx", "tsx", "watch", "apps/server/src/server.ts"]


# ============================================================
# Stage 5: Production dependencies
# ============================================================
FROM base AS production-dependencies

# Disable Husky during production dependency installation
ENV HUSKY=0

COPY package.json package-lock.json ./

COPY packages/shared/package.json ./packages/shared/
COPY apps/server/package.json ./apps/server/

# Install production dependencies only
RUN npm ci --omit=dev \
    --workspace=apps/server \
    --workspace=packages/shared


# ============================================================
# Stage 6: Production runtime (default / last stage)
# ============================================================
FROM base AS production

ENV NODE_ENV=production
ENV PORT=8080
ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

# Copy production node_modules
COPY --from=production-dependencies --chown=node:node \
    /app/node_modules ./node_modules

# Root package manifest
COPY --from=builder --chown=node:node \
    /app/package.json ./package.json

# Shared workspace
COPY --from=builder --chown=node:node \
    /app/packages/shared/package.json ./packages/shared/package.json

COPY --from=builder --chown=node:node \
    /app/packages/shared/dist ./packages/shared/dist

# Express backend
COPY --from=builder --chown=node:node \
    /app/apps/server/package.json ./apps/server/package.json

COPY --from=builder --chown=node:node \
    /app/apps/server/dist ./apps/server/dist

# Next.js build output
COPY --from=builder --chown=node:node \
    /app/apps/server/web/.next ./apps/server/web/.next

COPY --from=builder --chown=node:node \
    /app/apps/server/web/public ./apps/server/web/public

# Non-root user
USER node

EXPOSE 8080

CMD ["node", "apps/server/dist/src/server.js"]
