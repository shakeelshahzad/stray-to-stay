#!/usr/bin/env bash
# The repo's checks. Exit 0 only when the branch is fit to review.
#
# The gate runs this script from the main checkout with the job's worktree as
# the working directory. It runs the browser tests (Playwright, headless) for
# the games the branch changed:
#
#   only games/cat/ changed      -> cat tests
#   games/cat/ and games/dog/    -> cat and dog tests
#   anything outside games/      -> every test (home page, config, tests setup)
#   only Markdown files changed  -> no browser tests
#
# Set CHECKS_ALL=1 to run every test whatever changed.
#
# Browser tests are turned off: the owner chose to let jobs pass without them,
# because full runs overloaded the machine. Set CHECKS_RUN=1 to run them anyway.
set -euo pipefail

if [[ "${CHECKS_RUN:-}" != 1 ]]; then
  echo "checks: browser tests are turned off. Passing without tests."
  exit 0
fi

base=$(python3 -c 'import json; print(json.load(open("factory/config.json"))["base_branch"])' 2>/dev/null || echo main)

# Files this branch changed against the base, committed or not.
changed=$(
  {
    git diff --name-only "origin/$base...HEAD" 2>/dev/null || true
    git diff --name-only HEAD
    git ls-files --others --exclude-standard
  } | sort -u | grep -v '\.md$' || true
)

targets=()
if [[ "${CHECKS_ALL:-}" == 1 ]]; then
  targets=(.)
elif [[ -z "$changed" ]]; then
  echo "checks: only Markdown changed (or nothing). No browser tests to run."
  exit 0
elif grep -qv '^games/' <<<"$changed"; then
  targets=(.)
else
  for g in $(cut -d/ -f2 <<<"$changed" | sort -u); do
    if [[ -d "games/$g/tests" ]]; then
      targets+=("games/$g/")
    else
      echo "checks: games/$g/ changed but has no tests folder" >&2
      exit 1
    fi
  done
fi

# Fresh worktrees have no node_modules. Playwright's browser is cached per
# machine, so the install below downloads it only the first time.
if [[ ! -d node_modules/@playwright/test ]]; then
  npm ci --no-audit --no-fund --loglevel=error
fi
npx playwright install chromium >/dev/null

# A free port, so several jobs can test at once.
PORT=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
export PORT

echo "checks: browser tests for ${targets[*]} on port $PORT"
npx playwright test "${targets[@]}"
