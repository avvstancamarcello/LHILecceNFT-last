#!/usr/bin/env bash
set -euo pipefail

# Entra nella directory principale del progetto
cd "$(dirname "$0")/.."

RAW="flat.raw.sol"
OUT="flat_LHILecceNFTUpgradeable.sol"
CONTRACT_FILE="contracts/LHILecceNFTV3Upgradeable.sol"

echo "=== Avvio del processo di sanificazione ==="
echo "Contratto sorgente: $CONTRACT_FILE"

# Genera il file appiattito grezzo
npx hardhat flatten "$CONTRACT_FILE" > "$RAW"
echo "File grezzo '$RAW' creato con successo."

# Conta le righe da rimuovere prima della sanificazione
TOTAL_LINES=$(wc -l < "$RAW")
COMMENT_LINES=$(grep -c '^[[:space:]]*//' "$RAW")
PRAGMA_LINES=$(grep -c 'pragma solidity' "$RAW")
EMPTY_LINES=$(grep -c '^[[:space:]]*$' "$RAW")

# Pulisci il file e crea l'output definitivo
# Uccidi tutti i commenti SPDX e pragma
# Lascia il resto, rimuovendo solo le prime righe del banner di Hardhat e le righe vuote
grep -v 'SPDX-License-Identifier' "$RAW" | grep -v 'pragma solidity' | sed '
    1,10{
        /Sources flattened with hardhat/d
        /dotenv/d
        /^$/d
    }
    # Aggiungi le tre righe vuote prima di ogni nuova libreria
    /^[/][/] File @openzeppelin/i\\n\\n\\n
' > "$OUT"

# Aggiungi l'intestazione pulita all'inizio del file sanificato
cat > "${OUT}.tmp" <<'EOF'
/**
 * Submitted for verification at polygonscan.com on 2025-08-18
 */
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;
// Copyright (c) 2024-2025 Marcello Stanca - avvocato in Firenze
// Tutti i diritti riservati. Questo smart contract e il bouquet di funzioni originali sono opera esclusiva dell'autore.
EOF

cat "$OUT" >> "${OUT}.tmp"
mv "${OUT}.tmp" "$OUT"

# Rimuovi il file grezzo
rm "$RAW"

# Conta le righe finali e calcola quante ne sono state rimosse
FINAL_LINES=$(wc -l < "$OUT")
REMOVED_LINES=$((TOTAL_LINES - FINAL_LINES))
REMOVED_COMMENTS=$((COMMENT_LINES - 1)) # -1 perché ne lasciamo una
REMOVED_PRAGMAS=$((PRAGMA_LINES - 1)) # -1 perché ne lasciamo una

# Stampa il report
echo "=== Report di Sanificazione ==="
echo "Righe totali nel file grezzo: $TOTAL_LINES"
echo "Righe rimosse (commenti SPDX, pragma, banner Hardhat, righe vuote): $REMOVED_LINES"
echo "Numero di commenti SPDX-License-Identifier rimossi: $REMOVED_COMMENTS"
echo "Numero di dichiarazioni pragma solidity rimosse: $REMOVED_PRAGMAS"
echo "File finale pulito creato con successo: $OUT"
