#!/usr/bin/env bash
# local-only-audit.sh — prove this checkout and this host stay private.
#
# Exit code 0 only when every check passes. Any FAIL means something can reach
# past this machine and must be fixed before anyone calls the work done.
#
# Read-only: it inspects sockets, processes, git-tracked text and the built
# output. It never edits, kills or rebinds anything.

set -uo pipefail
cd "$(dirname "$0")/.." || exit 2

fails=0
pass() { printf 'PASS  %s\n' "$1"; }
fail() { printf 'FAIL  %s\n' "$1"; fails=$((fails + 1)); }
note() { printf 'NOTE  %s\n' "$1"; }

echo "== listeners =="
listeners=$(ss -ltnH 2>/dev/null | awk '{print $4}')
if [ -z "$listeners" ]; then
  note "no TCP listeners detected"
else
  while IFS= read -r addr; do
    [ -z "$addr" ] && continue
    host=${addr%:*}
    port=${addr##*:}
    # GitHub-hosted runners keep sshd on port 22. That listener is the runner, not PyPath.
    if [ -n "${GITHUB_ACTIONS:-}" ] && [ "$port" = "22" ]; then
      note "port 22 is the GitHub runner sshd, not PyPath ($addr)"
      continue
    fi
    case "$host" in
      127.*|[::1]|::1) ;;
      10.255.255.254) note "10.255.255.254 is the WSL DNS stub on a /32 loopback alias" ;;
      *) fail "listener on a routable address: $addr" ;;
    esac
  done <<< "$listeners"
fi
if [ "$fails" -eq 0 ]; then pass "every TCP listener is loopback-only"; fi
preview_port=$(node -e "const s=(require('./package.json').scripts||{}).preview||'';const m=s.match(/--port (\d+)/);process.stdout.write(m?m[1]:'4173')" 2>/dev/null)
if ss -ltnH 2>/dev/null | awk '{print $4}' | grep -q "127.0.0.1:${preview_port}$"; then
  pass "the preview is actually listening on 127.0.0.1:${preview_port}"
else
  note "the preview is not running; loopback checks above prove the code and host, not uptime"
fi

echo "== tunnel processes =="
if pgrep -af 'cloudflare[d]|ngro[k]|frc[p]|tmat[e]|serve[o]|localhost\.ru[n]' >/dev/null 2>&1; then
  pgrep -af 'cloudflare[d]|ngro[k]|frc[p]|tmat[e]|serve[o]|localhost\.ru[n]'
  fail "a tunnel process is running"
else
  pass "no tunnel process is running"
fi

echo "== tunnel binaries =="
found_bin=""
for bin in cloudflared ngrok frpc lt tmate; do
  if command -v "$bin" >/dev/null 2>&1; then found_bin="$found_bin $bin"; fi
done
if [ -n "$found_bin" ]; then fail "tunnel binary on PATH:$found_bin"; else pass "no tunnel binary on PATH"; fi

echo "== bind addresses =="
if grep -nE '0\.0\.0\.0|"::"' vite.config.ts >/dev/null 2>&1; then
  grep -nE '0\.0\.0\.0|"::"' vite.config.ts
  fail "vite.config.ts binds a wildcard address"
else
  pass "vite.config.ts has no wildcard bind"
fi
for script in start dev preview; do
  line=$(node -e "process.stdout.write((require('./package.json').scripts||{})['$script']||'')" 2>/dev/null)
  case "$line" in
    *"--host 127.0.0.1"*) pass "npm run $script binds 127.0.0.1" ;;
    "") note "npm run $script is not defined" ;;
    *) fail "npm run $script does not bind 127.0.0.1: $line" ;;
  esac
done

echo "== public-link references =="
if git grep -nE 'trycloudflare\.com|ngrok\.(io|app)|localtunnel\.me|localhost\.run|serveo\.net|lhr\.life|tunnel --url' -- . ':!scripts/local-only-audit.sh' ':!docs/MASTER-PROMPT-LOCAL-ONLY.md' >/dev/null 2>&1; then
  git grep -nE 'trycloudflare\.com|ngrok\.(io|app)|localtunnel\.me|localhost\.run|serveo\.net|lhr\.life|tunnel --url' -- . ':!scripts/local-only-audit.sh' ':!docs/MASTER-PROMPT-LOCAL-ONLY.md'
  fail "a public tunnel URL or command is committed"
else
  pass "no public tunnel URL or command in tracked files"
fi

echo "== CSP hosts =="
expected="connect-src 'self' https://huggingface.co https://*.hf.co"
csp=$(grep -m1 -o "connect-src [^;]*" public/_headers 2>/dev/null)
if [ "$csp" = "$expected" ]; then
  pass "connect-src is exactly the approved host set"
else
  fail "connect-src drifted: ${csp:-missing}"
fi
if [ "$(grep -lF "$expected" public/_headers netlify.toml vercel.json 2>/dev/null | wc -l)" -eq 3 ] \
  && grep -q 'MODEL_HOSTS = "https://huggingface.co https://\*.hf.co"' security-headers.ts \
  && ! grep -q 'https://cdn.jsdelivr.net' security-headers.ts; then
  pass "all four copies of the CSP agree, with no third-party script origin"
else
  fail "CSP copies disagree (public/_headers, netlify.toml, vercel.json, security-headers.ts)"
fi
if grep -q 'script-src[^;]*https\?://' public/_headers 2>/dev/null; then
  fail "script-src still grants a remote origin"
else
  pass "script-src grants no remote origin"
fi
if grep -qF 'PYODIDE_INDEX = `${import.meta.env?.BASE_URL ?? "/"}pyodide/`' src/runner/constants.ts 2>/dev/null; then
  pass "Pyodide is served from this origin"
else
  fail "Pyodide still loads from a remote origin"
fi

echo "== third-party code =="
if git grep -nE 'google-analytics|googletagmanager|gtag\(|plausible\.io|posthog|sentry\.io|mixpanel|segment\.(io|com)|hotjar|fullstory' -- src public >/dev/null 2>&1; then
  git grep -nE 'google-analytics|googletagmanager|gtag\(|plausible\.io|posthog|sentry\.io|mixpanel|segment\.(io|com)|hotjar|fullstory' -- src public
  fail "an analytics or error-reporting SDK is referenced"
else
  pass "no analytics, telemetry or error-reporting SDK"
fi
if git grep -nE 'rel="(preconnect|dns-prefetch)"' -- index.html public >/dev/null 2>&1; then
  git grep -nE 'rel="(preconnect|dns-prefetch)"' -- index.html public
  fail "the page contacts a third party before any feature needs it"
else
  pass "no preconnect or dns-prefetch to a third party"
fi
if grep -q 'localService === true' public/audio-test.js 2>/dev/null; then
  pass "the audio check refuses cloud voices"
else
  fail "the audio check can speak through a cloud voice without consent"
fi
if git grep -nE 'serviceWorker\.register' -- src public ':!src/offline/register.ts' >/dev/null 2>&1; then
  git grep -nE 'serviceWorker\.register' -- src public ':!src/offline/register.ts'
  fail "a second service worker is registered"
elif grep -qE 'https?://' src/offline/service-worker.js; then
  fail "the offline service worker names another site"
else
  pass "the only service worker is the offline copy, and it stays on this site"
fi

echo "== build output =="
if [ -d dist ]; then
  if find dist -name '*.map' | grep -q .; then fail "dist/ ships source maps"; else pass "dist/ ships no source maps"; fi
  if grep -qE 'src="https?://' dist/index.html; then fail "dist/index.html loads a remote script"; else pass "dist/index.html loads only same-origin scripts"; fi
else
  note "no dist/ to inspect"
fi

echo
if [ "$fails" -eq 0 ]; then
  echo "RESULT: PASS — loopback-only, no tunnel, no third-party code"
  exit 0
fi
echo "RESULT: FAIL — $fails check(s) need fixing"
exit 1
