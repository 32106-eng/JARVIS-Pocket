#!/usr/bin/env bash
# Prints unit test totals from the Gradle XML results.
set -euo pipefail

DIR="${1:-app/build/test-results/testDebugUnitTest}"
shopt -s nullglob
files=("$DIR"/*.xml)
if [ "${#files[@]}" -eq 0 ]; then
  echo "No unit test result files in $DIR"
  exit 0
fi

total() { grep -ho " $1=\"[0-9]*\"" "${files[@]}" | tr -dc '0-9\n' | awk '{ s += $1 } END { print s + 0 }'; }
echo "Unit tests: $(total tests) run, $(total failures) failed, $(total errors) errors, $(total skipped) skipped"
