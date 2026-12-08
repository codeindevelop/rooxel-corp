#!/usr/bin/env bash
# ROOXEL Main API — Deployment Wrapper Script
# Provides a simple unified command interface for Development and Production environments.
#
# Usage:
#   ./deploy/deploy.sh development up -d
#   ./deploy/deploy.sh development down
#   ./deploy/deploy.sh development logs -f
#   ./deploy/deploy.sh development restart identity-app-dev
#   ./deploy/deploy.sh production up -d
#   ./deploy/deploy.sh production down
#
# The script selects the correct environment compose file and .env file.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/../.." && pwd)"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${BLUE}[INFO]${NC} $*"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $*"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $*"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $*"
}

usage() {
    cat <<EOF
ROOXEL Main API Deployment Wrapper

Usage: $0 <environment> <docker-compose-command> [args...]

Environments:
  development    Start Development environment (with hot reload, loopback ports)
  production     Start Production environment (no host ports, requires secrets)

Commands:
  up -d          Start all services in detached mode
  down           Stop and remove containers (preserves volumes)
  stop           Stop containers without removing them
  restart        Restart services
  logs -f        Follow logs
  ps             List running services
  config         Validate and show resolved configuration

Examples:
  $0 development up -d
  $0 development logs -f
  $0 development restart identity-app-dev
  $0 development ps
  $0 production up -d
  $0 production down

Notes:
  - Development uses deploy/development/.env (copy from .env.example first)
  - Production uses deploy/production/.env (MUST set all required secrets)
  - Never use 'down -v' - it destroys persistent data
EOF
}

if [[ $# -lt 2 ]]; then
    usage
    exit 1
fi

ENVIRONMENT="$1"
shift
COMPOSE_CMD=("$@")

case "${ENVIRONMENT}" in
    development)
        COMPOSE_FILE="${SCRIPT_DIR}/development/compose.yaml"
        ENV_FILE="${SCRIPT_DIR}/development/.env"
        PROJECT_NAME="rooxel-main-api-dev"
        ;;
    production)
        COMPOSE_FILE="${SCRIPT_DIR}/production/compose.yaml"
        ENV_FILE="${SCRIPT_DIR}/production/.env"
        PROJECT_NAME="rooxel-main-api-prod"
        ;;
    *)
        log_error "Unknown environment: ${ENVIRONMENT}"
        log_error "Valid environments: development, production"
        exit 1
        ;;
esac

# Validate compose file exists
if [[ ! -f "${COMPOSE_FILE}" ]]; then
    log_error "Compose file not found: ${COMPOSE_FILE}"
    exit 1
fi

# Check for .env file
if [[ ! -f "${ENV_FILE}" ]]; then
    log_warn "Environment file not found: ${ENV_FILE}"
    log_warn "Copy from ${ENV_FILE}.example and configure:"
    log_warn "  cp ${ENV_FILE}.example ${ENV_FILE}"
    if [[ "${ENVIRONMENT}" == "production" ]]; then
        log_error "Production REQUIRES a configured .env file with all secrets."
        exit 1
    fi
fi

# Change to root directory for correct build context
cd "${ROOT_DIR}"

log_info "Environment: ${ENVIRONMENT}"
log_info "Compose file: ${COMPOSE_FILE}"
log_info "Env file: ${ENV_FILE}"
log_info "Project name: ${PROJECT_NAME}"
log_info "Command: docker compose --project-name ${PROJECT_NAME} -f ${COMPOSE_FILE} --env-file ${ENV_FILE} ${COMPOSE_CMD[*]}"

# Execute docker compose
exec docker compose \
    --project-name "${PROJECT_NAME}" \
    -f "${COMPOSE_FILE}" \
    --env-file "${ENV_FILE}" \
    "${COMPOSE_CMD[@]}"