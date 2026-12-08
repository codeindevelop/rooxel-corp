# ROOXEL Identity — Development Dockerfile
# Multi-stage build with development target for hot reload support.
# Compatible with Node.js 20 on Apple Silicon and other architectures.

# =============================================================================
# BASE STAGE - Common dependencies
# =============================================================================
FROM node:23-alpine AS base

# Install system dependencies for native modules and health checks
RUN apk add --no-cache \
    dumb-init \
    wget \
    curl \
    postgresql-client \
    redis \
    && npm install -g npm

# Set working directory
WORKDIR /app

# Copy package files for dependency caching
COPY package.json package-lock.json* ./
COPY prisma/ ./prisma/

# =============================================================================
# DEPENDENCIES STAGE - Install all dependencies
# =============================================================================
FROM base AS dependencies

# Install workspace dependencies
# This leverages Docker layer caching for package.json changes
RUN npm install --legacy-peer-deps

# Generate Prisma Client
RUN npx prisma generate

# =============================================================================
# DEVELOPMENT STAGE - Optimized for development workflow
# =============================================================================
FROM dependencies AS development

# Install NestJS CLI globally for development commands
RUN npm install -g @nestjs/cli

# Copy source code (will be overridden by bind mount in docker-compose)
COPY . .

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001 -G nodejs

# Change ownership of app directory
RUN chown -R nestjs:nodejs /app

USER nestjs

# Expose port (actual port set via environment)
EXPOSE 3000

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]

# Default command - runs NestJS in watch mode for hot reload
CMD ["npm", "run", "start:dev"]