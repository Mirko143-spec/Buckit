# syntax=docker/dockerfile:1
# Multi-stage Docker build for the Next.js app and the Socket.io chat server.

# ---------------------------------------------------------------------------
# Base
# ---------------------------------------------------------------------------
FROM node:22-alpine AS base
# Next.js standalone server requires glibc shims on Alpine.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---------------------------------------------------------------------------
# Dependencies (cached layer)
# ---------------------------------------------------------------------------
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile --ignore-scripts

# ---------------------------------------------------------------------------
# Build: Next.js standalone output + bundled socket server
# ---------------------------------------------------------------------------
FROM base AS builder
ENV NODE_ENV=production
ARG GIT_COMMIT=local

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN corepack enable && pnpm build

# `GIT_COMMIT` busts the bundle cache when the socket source changes.
RUN echo "socket-bundle ${GIT_COMMIT}" \
    && corepack enable \
    && pnpm exec esbuild src/lib/socket-server.ts \
        --bundle \
        --platform=node \
        --target=node22 \
        --format=cjs \
        --outfile=socket-server.cjs \
        --packages=external

# ---------------------------------------------------------------------------
# Runner: Next.js app (port 3000)
# ---------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static     ./.next/static
COPY --from=builder /app/public           ./public

EXPOSE 3000
CMD ["node", "server.js"]

# ---------------------------------------------------------------------------
# Runner: Socket.io chat server (port 3001)
# ---------------------------------------------------------------------------
FROM base AS socket-runner
ENV NODE_ENV=production
ENV PORT=3001
WORKDIR /app

COPY --from=deps    /app/node_modules     ./node_modules
COPY --from=builder /app/socket-server.cjs ./socket-server.cjs

EXPOSE 3001
CMD ["node", "socket-server.cjs"]
