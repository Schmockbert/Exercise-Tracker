#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."
until pg_isready -h "$PGHOST" -p "${PGPORT:-5432}" -U "$PGUSER" 2>/dev/null; do
  echo "PostgreSQL not ready yet, waiting..."
  sleep 2
done

echo "Running database migrations..."
cd /app && pnpm --filter @workspace/db run push 2>&1 || {
  echo "Push failed, trying force push..."
  pnpm --filter @workspace/db run push-force
}

echo "Starting application..."
exec node artifacts/api-server/dist/index.cjs
