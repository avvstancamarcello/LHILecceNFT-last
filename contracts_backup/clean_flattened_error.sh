#!/bin/bash

FILE="flat_LHILecceNFTV2Upgradeable.sol"
TMPFILE="${FILE}.tmp"

echo "Modifiche apportate a $FILE:"

# Stampa le righe che verranno rimosse
grep -nE 'pragma solidity \^0\.8(\.[0-9]+)?;|// Original license: SPDX_License_Identifier: MIT' "$FILE"

# Rimuove le righe e salva su file temporaneo
grep -vE 'pragma solidity \^0\.8(\.[0-9]+)?;|// Original license: SPDX_License_Identifier: MIT' "$FILE" > "$TMPFILE"

# Sovrascrive il file originale
mv "$TMPFILE" "$FILE"

echo "Pulizia completata!"
