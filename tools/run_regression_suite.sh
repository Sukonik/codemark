#!/usr/bin/env bash
# Run the complete CodeMark Node regression suite from the repository root.
# Collect all outcomes rather than masking later failures after the first one.
set -uo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." || exit 1
shopt -s nullglob
export LC_ALL=C
tests=(tools/test_*.mjs)
if (( ${#tests[@]} == 0 )); then
  echo "ERROR: no tools/test_*.mjs files found" >&2
  exit 1
fi
for required in tools/test_saves.mjs tools/audit_quests.mjs; do
  if [[ ! -f "$required" ]]; then
    echo "ERROR: required suite missing: $required" >&2
    exit 1
  fi
done
tests+=(tools/audit_quests.mjs)
passed=0
failed=()
for test_file in "${tests[@]}"; do
  printf '\n=== %s ===\n' "$test_file"
  if node "$test_file"; then
    ((passed+=1))
    printf 'PASS %s\n' "$test_file"
  else
    failed+=("$test_file")
    printf 'FAIL %s\n' "$test_file" >&2
  fi
done
printf '\nRegression results: %d passed, %d failed, %d total\n' "$passed" "${#failed[@]}" "${#tests[@]}"
if (( ${#failed[@]} > 0 )); then
  printf 'Failed checks:\n' >&2
  printf '  %s\n' "${failed[@]}" >&2
  exit 1
fi
