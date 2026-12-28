#!/usr/bin/env bash
# issue-state.sh — read issue state cleanly via the GitHub API.
# Fixes the broken `gh issue view` default-text output (deprecated projectCards).
#
# Usage:
#   scripts/issue-state.sh <issue-number> [--json | --text]
set -euo pipefail

REPO="${REPO:-m00nk0d3/productops-copilot}"
ISSUE="${1:?usage: issue-state.sh <issue-number> [--json|--text]}"
MODE="${2:-text}"
TOKEN="$(gh auth token)"

BASE="https://api.github.com/repos/${REPO}/issues/${ISSUE}"
HDR=(-H "Authorization: Bearer ${TOKEN}" -H "Accept: application/vnd.github+json")

if [ "$MODE" = "json" ]; then
  curl -s -X GET "${BASE}" "${HDR[@]}" --data @/dev/null
  exit 0
fi

read_body() { curl -s -X GET "${BASE}" "${HDR[@]}" --data @/dev/null; }

printf 'number     : %s\n' "$(read_body | jq '.number')"
printf 'state      : %s\n' "$(read_body | jq -r '.state')"
printf 'assignee   : %s\n' "$(read_body | jq -r '.assignee.login // "unassigned"')"
printf 'milestone  : %s\n' "$(read_body | jq -r '.milestone.number // "none"')"
printf 'labels     : %s\n' "$(read_body | jq -c '[.labels[].name]')"
printf 'title      : %s\n' "$(read_body | jq -r '.title')"
printf 'body       :\n%s\n' "$(read_body | jq -r '.body')"
