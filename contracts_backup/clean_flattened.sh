#!/usr/bin/env bash

set -euo pipefail



cd "$(dirname "$0")/.."



RAW="flat.raw.sol"

OUT="flat_LHILecceflattened_clean.sol"

CONTRACT_FILE="contracts/LHILecceNFT.sol"



echo "=== Avvio del processo di sanificazione ==="

echo "Contratto sorgente: $CONTRACT_FILE"



# Genera il file appiattito grezzo

npx hardhat flatten "$CONTRACT_FILE" > "$RAW"

echo "File grezzo '$RAW' creato con successo."



# Conta le righe da rimuovere prima della sanificazione

TOTAL_LINES_PRE=$(wc -l < "$RAW")

SPDX_DASH_LINES=$(grep -c 'SPDX-License-Identifier' "$RAW")

SPDX_UNDERSCORE_LINES=$(grep -c 'SPDX_License_Identifier' "$RAW")

PRAGMA_LINES_PRE=$(grep -c 'pragma solidity' "$RAW")



echo "=== Report Preliminare ==="

echo "Conteggio SPDX (con trattino) prima della sanificazione: $SPDX_DASH_LINES"

echo "Conteggio SPDX (con underscore) prima della sanificazione: $SPDX_UNDERSCORE_LINES"

echo "Conteggio pragma solidity prima della sanificazione: $PRAGMA_LINES_PRE"

echo "Righe totali del file grezzo: $TOTAL_LINES_PRE"



# Pulisci il file e crea l'output definitivo

# Uccidi tutti i commenti SPDX e pragma, indipendentemente dal formato

grep -v 'SPDX-License-Identifier' "$RAW" | \

grep -v 'SPDX_License_Identifier' | \

grep -v 'pragma solidity' | \

sed '
# Rimuovi i commenti di intestazione non necessari e le righe vuote nelle prime 10 righe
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

TOTAL_LINES_POST=$(wc -l < "$OUT")

SPDX_DASH_LINES_POST=$(grep -c 'SPDX-License-Identifier' "$OUT" || true)

PRAGMA_LINES_POST=$(grep -c 'pragma solidity' "$OUT" || true)

REMOVED_SPDX=$((SPDX_DASH_LINES + SPDX_UNDERSCORE_LINES - SPDX_DASH_LINES_POST))

REMOVED_PRAGMA=$((PRAGMA_LINES_PRE - PRAGMA_LINES_POST))

REMOVED_TOTAL=$((TOTAL_LINES_PRE - TOTAL_LINES_POST))



# Stampa il report finale

echo "=== Report di Sanificazione Finale ==="

echo "Righe totali nel file grezzo: $TOTAL_LINES_PRE"

echo "Righe totali nel file pulito: $TOTAL_LINES_POST"

echo "Righe rimosse: $REMOVED_TOTAL"

echo "Numero di commenti SPDX rimossi: $REMOVED_SPDX"

echo "Numero di dichiarazioni pragma solidity rimosse: $REMOVED_PRAGMA"

echo "File finale pulito creato con successo: $OUT"
