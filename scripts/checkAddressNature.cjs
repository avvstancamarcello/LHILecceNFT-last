/**
 * Script: checkAddressNature.cjs (ESTESO per proxy minimal EIP-1167)
 * Scarica il bytecode di uno o più address su Polygon (o altre chain EVM)
 * e determina se sono EOA, smart contract, proxy (EIP-1967, Minimal Proxy EIP-1167, OpenZeppelin) o implementation.
 * 
 * Usage:
 *   node checkAddressNature.cjs <address1> <address2> ...
 * 
 * Prerequisiti:
 *   npm install ethers@5
 */

const { ethers } = require("ethers");

// Modifica qui il tuo endpoint se usi un nodo diverso:
const RPC_URL = "https://polygon-rpc.com/";

const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

// Proxy pattern slot (EIP-1967) per individuare l'implementation
const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

// Funzione per leggere lo storage (compatibile con ethers v5)
async function getImplementation(address) {
  try {
    const storage = await provider.getStorageAt(address, IMPLEMENTATION_SLOT);
    if (!storage || storage === "0x" || storage === ethers.constants.HashZero) return null;
    // L'address implementation è nei 20 byte meno significativi (ultimo 40 caratteri hex)
    return ethers.utils.getAddress("0x" + storage.slice(-40));
  } catch {
    return null;
  }
}

// Funzione per riconoscere minimal proxy (EIP-1167)
function getMinimalProxyImplementation(code) {
  // Il minimal proxy classico ha questa forma:
  // 0x363d3d373d3d3d363d73<address>5af43d82803e903d91602b57fd5bf3
  // Può essere anche 0x3d602d80600a3d3981f3 (OpenZeppelin)
  // Riconosci i due pattern più comuni
  code = code.replace(/^0x/, "");
  // OpenZeppelin minimal proxy pattern
  const ozPattern = /^363d3d373d3d3d363d73([a-f0-9]{40})5af43d82803e903d91602b57fd5bf3$/i;
  const oz2Pattern = /^3d602d80600a3d3981f3$/i;
  // Più tollerante: cerca la sequenza 363d3d373d3d3d363d73 e 5af43d82803e903d91602b57fd5bf3
  const regex = /(363d3d373d3d3d363d73)([a-f0-9]{40})(5af43d82803e903d91602b57fd5bf3)/i;
  // Cerca anche il pattern con PUSH20 <address>
  const match = code.match(regex);
  if (match) {
    return "0x" + match[2];
  }
  // OpenZeppelin V2 (più corto, senza address hardcoded)
  if (oz2Pattern.test(code)) {
    return "(MinimalProxy, implementation via deployment)";
  }
  return null;
}

async function analyzeAddress(address) {
  const code = await provider.getCode(address);
  if (code === "0x" || code === "0x0") {
    return { address, type: "EOA", implementation: null };
  }

  // Check proxy pattern (EIP-1967)
  let implementation = null;
  try {
    implementation = await getImplementation(address);
    if (
      implementation &&
      implementation !== ethers.constants.AddressZero &&
      implementation.toLowerCase() !== "0x0000000000000000000000000000000000000000"
    ) {
      return { address, type: "Proxy (EIP-1967)", implementation };
    }
  } catch {}

  // Check minimal proxy (EIP-1167)
  const minimalImpl = getMinimalProxyImplementation(code);
  if (minimalImpl) {
    return { address, type: "MinimalProxy (EIP-1167)", implementation: minimalImpl };
  }

  // Altri pattern custom (puoi inserire logiche aggiuntive qui)

  // Se non è proxy noto, considera come contract normale
  return { address, type: "Contract", implementation: null };
}

async function main() {
  const addresses = process.argv.slice(2);
  if (addresses.length === 0) {
    console.error("Usage: node checkAddressNature.cjs <address1> <address2> ...");
    process.exit(1);
  }

  for (const addr of addresses) {
    try {
      const result = await analyzeAddress(addr);
      console.log(`Address: ${result.address}`);
      console.log(`  Type: ${result.type}`);
      if (result.implementation) {
        console.log(`  Implementation: ${result.implementation}`);
      }
      console.log("-----");
    } catch (e) {
      console.error(`Errore su ${addr}:`, e.message);
    }
  }
}

main();
