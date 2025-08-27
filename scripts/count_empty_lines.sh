#!/usr/bin/env bash

# File da analizzare
FILE="flat_LHILecceNFTV3Upgradeable.sol"

echo "=== Analisi delle righe vuote nel file '$FILE' ==="

# Conta le righe completamente vuote (senza spazi)
EMPTY_LINES_COUNT=$(grep -c '^$' "$FILE")
echo "1. Conteggio righe vuote (senza spazi): $EMPTY_LINES_COUNT"

# Conta le righe vuote o con soli spazi
WHITESPACE_LINES_COUNT=$(grep -c '^[[:space:]]*$' "$FILE")
echo "2. Conteggio righe vuote (con o senza spazi): $WHITESPACE_LINES_COUNT"

echo "=== Analisi completata ==="
