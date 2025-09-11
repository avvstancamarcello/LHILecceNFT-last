// Script CJS compatibile con ethers v5 per verificare l'implementazione collegata a un proxy (EIP-1967)
const { ethers } = require("ethers");

// Inserisci qui il tuo RPC provider (Polygon mainnet)
const RPC_URL = "https://polygon-rpc.com/";

// Indirizzo del proxy da controllare
const proxyAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";

// Slot EIP-1967 dell'implementazione
const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

async function main() {
  const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

  // Leggi lo storage slot dell'implementazione
  const slotValue = await provider.getStorageAt(proxyAddress, IMPLEMENTATION_SLOT);
  // Gli ultimi 20 byte sono l'address dell'implementazione
  const implementationAddress = "0x" + slotValue.slice(-40);

  console.log("L'implementazione collegata al proxy", proxyAddress, "è:");
  console.log(implementationAddress);
}

main().catch(console.error);
