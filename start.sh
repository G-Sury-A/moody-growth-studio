#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "Starting Moody Growth Studio Backend (FastAPI on :8000)..."
cd "$ROOT_DIR/backend"
.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 &
BACKEND_PID=$!

cleanup() {
  echo "Stopping Moody Growth Studio..."
  kill "$BACKEND_PID" 2>/dev/null || true
}
trap cleanup EXIT

echo "Starting Moody Growth Studio Frontend (Next.js on :3000)..."
cd "$ROOT_DIR/frontend"
npm run dev
