# ROOXEL Identity — Production Dockerfile
# Multi-stage build for minimal production images.
# Non-root runtime user, no development tooling, proper signal handling.

# =============================================================================
# BASE STAGE - Common dependencies
# =============================================================================
FROM node:20-alpine AS base

# Install system dependencies for runtime only
RUN apk add --no-cache \
    dumb-init \
    wget \
    curl \
    postgresql-client \
    redis \
    && npm install -g npm@latest

# Set working directory
WORKDIR /app

# =============================================================================
# BUILDER STAGE - Build application
# =============================================================================
FROM base AS builder

# Copy package files for dependency caching
COPY package.json package-lock.json* ./
COPY prisma/ ./prisma/

# Install all dependencies (including devDependencies for build)
RUN npm ci --include-workspace-root

# Generate Prisma Client
RUN npx prisma generate

# Copy source code
COPY . .

# Build application
RUN npm run build

# =============================================================================
# PRODUCTION DEPENDENCIES STAGE - Production-only dependencies
# =============================================================================
FROM base AS prod-dependencies

# Copy package files
COPY package.json package-lock.json* ./
COPY prisma/ ./prisma/

# Install only production dependencies
RUN npm ci --omit=dev --include-workspace-root

# Generate Prisma Client
RUN npx prisma generate

# =============================================================================
# PRODUCTION STAGE - Minimal runtime image
# =============================================================================
FROM node:20-alpine AS production

# Install only runtime dependencies
RUN apk add --no-cache \
    dumb-init \
    wget \
    curl \
    postgresql-client \
    redis

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 -G nodejs

# Set working directory
WORKDIR /app

# Copy production dependencies
COPY --from=prod-dependencies --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=prod-dependencies --chown=nestjs:nodejs /app/prisma ./prisma

# Copy built application
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./

# Switch to non-root user
USER nestjs

# Expose port (actual port set via environment)
EXPOSE 3000

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]

# Default command - runs production build
CMD ["node", "dist/main.js"]