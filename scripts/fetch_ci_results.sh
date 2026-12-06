#!/usr/bin/env bash
# Downloads the newest Android CI run (logs + artifacts) into ci-results/ so it can be shared for debugging.
# Needs the GitHub CLI (https://cli.github.com) signed in to your account: gh auth login
set -euo pipefail

command -v gh > /dev/null || { echo "Install the GitHub CLI first: https://cli.github.com" >&2; exit 1; }

RUN_ID="${1:-$(gh run list --workflow android-ci.yml --limit 1 --json databaseId --jq '.[0].databaseId')}"
OUT="ci-results/run-$RUN_ID"
mkdir -p "$OUT"

gh run view "$RUN_ID" --json status,conclusion,url,jobs > "$OUT/run.json"
gh run view "$RUN_ID" --log > "$OUT/full.log" || echo "full log not available yet"
gh run download "$RUN_ID" --dir "$OUT/artifacts" || echo "no artifacts to download"
echo "Saved to $OUT"
