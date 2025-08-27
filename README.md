# LHI Lecce NFT (Upgradeable ERC-1155)

[![CI](https://github.com/OWNER/REPO/actions/workflows/solidity-security.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/solidity-security.yml)

Collezione NFT e token fungibili LHI Lecce, basata su Solidity 0.8.26 e OpenZeppelin Upgradeable, sviluppata e testata con Hardhat.

## Security

Questo repository è stato sviluppato con particolare attenzione alla sicurezza end‑to‑end e a un monitoraggio continuo della robustezza dello smart contract:

- Hardhat (ultima versione disponibile nel progetto) come toolchain di build, test e verifica; pipeline di test automatizzati e aggiornamento costante della toolchain.
- Librerie OpenZeppelin Upgradeable aggiornate e verificate per la piena compatibilità con il proxy pattern e la corretta interazione tra i mixin (ERC1155, AccessControl, Pausable, ReentrancyGuard, ERC1155Supply).
- Analisi statica e linting:
  - Solhint con regole consigliate e vincolo del compilatore 0.8.26.
  - Slither con whitelist di rilevazioni ad alto impatto per la sicurezza dell’utente (reentrancy-eth, arbitrary-send, tx-origin, controlled-delegatecall, unchecked-lowlevel, timestamp, weak-prng, suicidal, shadowing-state) e esclusione del rumore da dipendenze e build directories.
  - Semgrep con regole community per Solidity.
- Strumenti interni di fuzzy check mirati alla sola regione del contratto utente nel file flatten, per ridurre i falsi positivi da librerie e concentrarsi sul codice applicativo (inclusi suggerimenti su whenNotPaused e verifiche sui modelli di reentrancy e access control).
- Rescue functions protette da `nonReentrant`, RBAC con `onlyRole`, e `Pausable` per controllo operativo; anti‑bot con blocklist e rate limiting.
- Verifica della perfetta interazione delle funzioni del contratto dopo ogni intervento incrementale: le modifiche sono state esaminate sotto il riflettore dell’ultima versione di Hardhat e con librerie OpenZeppelin aggiornate, assicurando compatibilità e sicurezza a ogni passo.
- Verifica on‑chain: il contratto è stato verificato su Polygon in data 19 agosto 2025.
- Revisione assistita da AI: il codice è stato esaminato con i più avanzati strumenti di intelligenza artificiale disponibili alla data del deploy su rete Polygon (19 agosto 2025), per supportare analisi statica, suggerimenti di hardening e riduzione di falsi positivi nei report.

## Continuous Integration (CI) e badge

Il badge “CI” qui sopra indica lo stato delle verifiche automatiche (lint, analisi statica e controlli di sicurezza) eseguite da GitHub Actions a ogni push/PR.

- Verde: tutti i controlli sono passati (Solhint, Slither, Semgrep, ecc.).
- Rosso: almeno un controllo ha trovato problemi; consultare i log del job fallito.

Nota: sostituisci `OWNER/REPO` nell’URL del badge con l’organizzazione e il nome del repository GitHub dopo il primo push.

### Nota per i contributor: cache Hardhat riutilizzabile in CI

Per velocizzare le compilazioni in CI, questo repo include una action composita per ripristinare la cache di Hardhat (artifacts/cache):

- Percorso: `./.github/actions/hardhat-cache`
- Uso nei job che compilano:
  - Aggiungi dopo lo step `setup-node` la riga:
    - `uses: ./.github/actions/hardhat-cache`
  - Esempio minimo:
    - `- name: Hardhat cache` / `uses: ./.github/actions/hardhat-cache`

La chiave di cache include `package-lock.json`, `hardhat.config.js` e tutti i file in `contracts/**/*.sol`, così le modifiche al codice o alle dipendenze invalidano correttamente la cache.

Esempio completo di job YAML che compila e testa con cache Hardhat:

```yaml
jobs:
  hardhat-build-and-test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Hardhat cache
        uses: ./.github/actions/hardhat-cache
      - name: Install deps
        run: npm ci
      - name: Compile
        run: npx hardhat compile
      - name: Test
        run: npm test --silent
```

Esempio job Slither che riusa la stessa cache prima della compilazione:

```yaml
jobs:
  slither-analysis:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - name: Hardhat cache
        uses: ./.github/actions/hardhat-cache
      - name: Install deps
        run: npm ci
      - name: Compile (Hardhat)
        run: npx hardhat compile
      - name: Run Slither
        uses: crytic/slither-action@v0.3.1
        with:
          slither-args: "--ignore-compile --config-file .slither.json ."
```

## Caratteristiche principali

- Standard ERC‑1155 upgradeable con `ERC1155Supply`.
- Access control granulare (`AccessControlUpgradeable`).
- Pausable e ReentrancyGuard per difese operative.
- Funzioni di mint/burn, prezzi dinamici e logging selettivo.
- Funzioni rescue per ERC20/ERC721/ERC1155/ETH.

## Sviluppo

- Compilazione, test e deploy tramite Hardhat.
- Flatten per verifica su block explorer (con pulizia pragma/SPDX dove necessario).

## Licenza

MIT. Copyright © 2023‑2025 Marcello Stanca.

## Indirizzi di deploy e verifica

Questa versione dello smart contract fa parte di un ecosistema interconnesso con il contratto modulare e aggiornabile "LHILecceNFT Tandem".

- **Proxy ERC-1155**: `0xF96ab75dEf75945e3E4a62E918468d49DaC97598`
- **Implementation (LHILecceNFT Tandem)**: `0xB859f421030248955F3211E9CFA9D1CCDE1CBd34`

Il file flatten aggiornato per la verifica su Polygonscan è `flat_LHILecceNFTUpgradeable.sol`.

### Verifica su Polygonscan

Per verificare l'implementazione su Polygonscan:
1. Apri la pagina dell'implementation (`0xB859f421030248955F3211E9CFA9D1CCDE1CBd34`) su Polygonscan.
2. Seleziona "Verify and Publish" e carica il file `flat_LHILecceNFTUpgradeable.sol`.
3. Imposta il compilatore su Solidity 0.8.26 e la licenza su MIT.
4. Assicurati che l'intestazione del flatten sia aggiornata alla data odierna (20 agosto 2025).

**Nota:** Questo smart contract interagisce e si integra con altri moduli dell’ecosistema LHI Lecce NFT.

## Perché Polygon

La rete Polygon è stata scelta per convenienza ed efficienza operative rispetto a Ethereum L1:

- Commissioni (GAS) significativamente inferiori, adatte a use‑case consumer e mint frequenti.
- Maggiore rapidità nelle conferme e throughput più elevato, migliorando l’esperienza utente.
- Piena compatibilità EVM e integrazione con l’ecosistema tooling (Hardhat, OpenZeppelin, explorer) mantenendo la portabilità del codice.
