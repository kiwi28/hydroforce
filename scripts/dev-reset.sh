#!/bin/bash
# Reset development environment
set -e

echo "==> Stopping and removing containers..."
docker compose -f "$(dirname "$0")/../docker-compose.yml" down -v 2>/dev/null || true

echo "==> Starting fresh environment..."
docker compose -f "$(dirname "$0")/../docker-compose.yml" up -d

echo "==> Waiting for PocketBase to be ready..."
for i in $(seq 1 30); do
  if curl -s http://localhost:8090/api/health > /dev/null 2>&1; then
    echo "==> PocketBase is ready!"
    break
  fi
  sleep 2
done

echo "==> Setting up schema..."
bash "$(dirname "$0")/setup-schema.sh"

echo ""
echo "========================================="
echo "  Dev environment ready!"
echo "  Frontend:  http://localhost:3000"
echo "  PocketBase: http://localhost:8090/_/"
echo "========================================="
