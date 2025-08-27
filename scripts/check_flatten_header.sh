#!/usr/bin/env bash
# Fail pre-commit if flattened header is wrong
set -euo pipefail

FILE="flat_LHILecceNFTUpgradeable.sol"
# Check if the flattened file is staged in this commit
if ! git diff --cached --name-only | grep -qx "$FILE"; then
  # Not staged: nothing to check
  exit 0
fi

# Extract staged version to a temp file
TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT
if ! git show ":$FILE" > "$TMP" 2>/dev/null; then
  echo "[flatten-guard] Impossibile leggere il file dallo staging: $FILE" >&2
  exit 1
fi

# Show first lines for debugging
echo "[flatten-guard] Prime 15 righe del file staged ($FILE):"
head -n 15 "$TMP" || true

# Checks
if ! head -n 5 "$TMP" | grep -q "Submitted for verification at polygonscan.com on 2025-08-18"; then
  echo "[flatten-guard][ERROR] Commento di verifica Polygonscan (data 2025-08-18) mancante o errato nelle prime righe." >&2
  exit 1
fi
if ! head -n 5 "$TMP" | grep -q "^// SPDX-License-Identifier: MIT"; then
  echo "[flatten-guard][ERROR] Intestazione SPDX mancante nelle prime 5 righe." >&2
  exit 1
fi
if ! head -n 10 "$TMP" | grep -q "^pragma solidity \^0\.8\.26;"; then
  echo "[flatten-guard][ERROR] 'pragma solidity ^0.8.26;' mancante nelle prime 10 righe." >&2
  exit 1
fi
if head -n 25 "$TMP" | grep -E -q '(dotenv|Sources flattened with hardhat)'; then
  echo "[flatten-guard][ERROR] Rilevati banner indesiderati (dotenv/Hardhat) nelle prime righe." >&2
  exit 1
fi

echo "[flatten-guard] OK"
