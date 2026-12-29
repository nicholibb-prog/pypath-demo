#!/usr/bin/env bash
# scrub-for-publish.sh — find (and optionally replace) personal identifiers
# before this repository becomes public.
#
# Dry run by default, so it is safe to run any time:
#     ./scripts/scrub-for-publish.sh
# Apply on a throwaway branch, never on main:
#     git switch -c publish-scrub && ./scripts/scrub-for-publish.sh --apply
#
# What it cannot fix, and you must decide by hand:
#   * scripts/local machine-preflight.mjs pins the owner's hostname and clone path on
#     purpose (it refuses to install on the wrong PC). Make it read
#     PYPATH_HOSTNAME / os.hostname() or delete the guard if the repo is public.
#   * commit metadata (author email) and history blobs, including the dead
#     trycloudflare hostname in commit 523e646. Use git-filter-repo for those.

set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1

apply=0
[ "${1:-}" = "--apply" ] && apply=1

windows_user=$(printf '%s' 'C:\Users\<user>')
windows_user_safe=$(printf '%s' 'C:\Users\<you>')
hostname_literal="WORKSTATION"
owner_first="Nicholi"

files=$(git grep -l -e "$windows_user" -e "$hostname_literal" -e "$owner_first" -- . ':!scripts/scrub-for-publish.sh' 2>/dev/null || true)
if [ -z "$files" ]; then
  echo "RESULT: CLEAN - no personal identifiers in tracked files"
  exit 0
fi

echo "paths, hostname and owner name appear in:"
printf '%s\n' "$files" | sed 's/^/  /'
echo

if [ "$apply" -eq 0 ]; then
  echo "dry run: pass --apply on a throwaway branch to rewrite them"
  echo "RESULT: FOUND - $(printf '%s\n' "$files" | wc -l) file(s)"
  exit 1
fi

for f in $files; do
  python3 - "$f" "$windows_user" "$windows_user_safe" "$hostname_literal" "$owner_first" <<'PY'
import sys
path, old_path, new_path, host, owner = sys.argv[1:6]
with open(path, encoding="utf-8") as fh:
    text = fh.read()
text = text.replace(old_path, new_path)
text = text.replace(host, "<this-PC>")
text = text.replace(owner, "<owner>")
with open(path, "w", encoding="utf-8") as fh:
    fh.write(text)
PY
  git add "$f"
done

echo
echo "Rewritten and staged. Now, by hand:"
echo "  1. Fix scripts/local machine-preflight.mjs, which pins the hostname and clone path."
echo "  2. Update the tests that assert the old literals (src/launch-contract.test.ts, src/local machine/preflight.test.ts)."
echo "  3. Run: npm test && npm run build && npm run audit:local"
echo "  4. Rewrite history separately (git-filter-repo) if the blobs must go too."
echo "RESULT: REWRITTEN - review with git diff --cached"

