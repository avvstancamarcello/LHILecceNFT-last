# LHITokenManager: Documentazione Funzioni Bridge Cross-Chain

## Funzioni principali

### requestBridge
Richiede il trasferimento di token/NFT da questa chain verso un'altra (Polygon, Ethereum, Base, BNB, ecc.).

**Signature:**
```solidity
function requestBridge(uint256 tokenId, uint256 amount, uint256 toChainId, address toAddress) external
```
- Blocca `amount` del `tokenId` dell'utente chiamante in attesa del bridge.
- Emette l'evento `BridgeRequested`.
- Da integrare con bridge esterni (es: LayerZero, Axelar, Wormhole) che ascoltano l'evento e gestiscono il trasferimento cross-chain.

### completeBridge
Completa il trasferimento cross-chain ricevendo asset da un'altra chain.

**Signature:**
```solidity
function completeBridge(address user, uint256 tokenId, uint256 amount, uint256 fromChainId, address fromAddress) external onlyOwner
```
- Sblocca `amount` del `tokenId` per l'utente destinatario.
- Emette l'evento `BridgeCompleted`.
- Da chiamare solo da bridge esterno o owner (in produzione, da limitare a bridge).

### lockForBridge / unlockForBridge
Gestione manuale del lock/unlock di asset per bridge (per recovery o operazioni amministrative).

**Signature:**
```solidity
function lockForBridge(address user, uint256 tokenId, uint256 amount) external onlyOwner
function unlockForBridge(address user, uint256 tokenId, uint256 amount) external onlyOwner
```

## Flusso tipico di bridging
1. L'utente chiama `requestBridge` specificando token, quantità, chain di destinazione e indirizzo destinatario.
2. Il contratto blocca gli asset e genera l'evento `BridgeRequested`.
3. Un bridge esterno (off-chain relayer o smart contract) ascolta l'evento, esegue il trasferimento cross-chain e chiama `completeBridge` sulla chain di destinazione.
4. Il contratto di destinazione sblocca/minta gli asset per l'utente e genera l'evento `BridgeCompleted`.

## Integrazione con bridge esterni
- Queste funzioni sono "hook" compatibili con bridge come LayerZero, Axelar, Wormhole, ecc.
- L'integrazione effettiva richiede l'implementazione di relayer off-chain o smart contract bridge che ascoltano gli eventi e gestiscono la messaggistica cross-chain.
- Per la produzione, limitare l'accesso a `completeBridge` solo ai bridge ufficiali tramite controlli di accesso (whitelist, role, ecc.).

## Sicurezza
- Gli asset sono bloccati in attesa del bridge, riducendo il rischio di double-spend.
- È fondamentale integrare controlli di accesso e validazione delle chiamate cross-chain.
