#!/usr/bin/env bash
# Clean install from the lockfile, then serve the production build.
# Preview listens at http://127.0.0.1:4173 (same origin as npm start).
# Windows local machine: use scripts\clean-install.cmd or rebuild-pypath.cmd instead.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "PyPath clean install"
echo "Steps: npm ci, npm run build, npm run preview"
echo "Preview URL: http://127.0.0.1:4173"

if [[ "${1:-}" == "--dry-run" ]]; then
  echo "DRY RUN — commands that would run from $(pwd):"
  echo "  npm ci"
  echo "  npm run build"
  echo "  npm run preview"
  echo "Preview would listen at http://127.0.0.1:4173"
  exit 0
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js was not found on PATH. See docs/local machine-INSTALL.md" >&2
  exit 1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "npm was not found on PATH. See docs/local machine-INSTALL.md" >&2
  exit 1
fi
if [[ ! -f package.json ]]; then
  echo "package.json not found. Run this from the PyPath repo." >&2
  exit 1
fi

echo "[1/3] npm ci"
npm ci
echo "[2/3] npm run build"
npm run build
echo "[3/3] npm run preview"
echo "Keep this terminal open. App: http://127.0.0.1:4173"
exec npm run preview
