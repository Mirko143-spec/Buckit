#!/bin/sh
# Drizzle schema-sync entrypoint.
#
# Waits for Postgres readiness, ensures pg_trgm exists, runs `drizzle-kit push`
# against the schema, and optionally seeds the database.
#
# Required env: POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB.
# Optional env: POSTGRES_HOST (default: db), RUN_SEED ("true" to seed).

set -eu

PGHOST="${POSTGRES_HOST:-db}"
PGPORT="${POSTGRES_PORT:-5432}"
READINESS_ATTEMPTS="${READINESS_ATTEMPTS:-60}"

corepack enable

echo "→ Waiting for Postgres at ${PGHOST}:${PGPORT} ..."
i=0
while [ "$i" -lt "$READINESS_ATTEMPTS" ]; do
    if PGPASSWORD="$POSTGRES_PASSWORD" pg_isready \
        -h "$PGHOST" -p "$PGPORT" \
        -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; then
        break
    fi
    i=$((i + 1))
    sleep 1
done

echo "→ Verifying DB connectivity as $POSTGRES_USER ..."
PGPASSWORD="$POSTGRES_PASSWORD" psql \
    -h "$PGHOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    -c 'select 1' >/dev/null

echo "→ Ensuring extension pg_trgm exists ..."
PGPASSWORD="$POSTGRES_PASSWORD" psql \
    -h "$PGHOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    -c 'CREATE EXTENSION IF NOT EXISTS pg_trgm;' >/dev/null

echo "→ Running drizzle-kit push ..."
node node_modules/.pnpm/drizzle-kit@0.31.10/node_modules/drizzle-kit/bin.cjs \
    push --force --verbose
echo "→ Drizzle push complete."

if [ "${RUN_SEED:-false}" = "true" ]; then
    echo "→ RUN_SEED=true, running seed ..."
    pnpm tsx src/db/seed.ts
    echo "→ Seed complete."
else
    echo "→ RUN_SEED!=true, skipping seed."
fi
