#!/usr/bin/env bash
# SafeCircle — single script to run the app
# Usage: ./start.sh   or   bash start.sh

set -e
cd "$(dirname "$0")"

# Avoid "Failed to patch lockfile" / SWC patch error when running next dev
export NEXT_IGNORE_INCORRECT_LOCKFILE=1

echo "→ Ensuring database is ready..."
npx prisma generate

echo "→ Starting dev server at http://localhost:3000"
exec npm run dev
