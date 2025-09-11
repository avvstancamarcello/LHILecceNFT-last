/**
 * Controlla se un address è un minimal proxy (EIP-1167) oppure un altro tipo di contract.
 * npm install ethers@5
 * Usage: node checkIfMinimalProxy.cjs <address>
 */

const { ethers } = require("ethers");

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

// Funzione che rileva EIP-1167 minimal proxy nel bytecode
function detectMinimalProxy(code) {
  code = code.replace(/^0x/, "");
  // Pattern OpenZeppelin minimal proxy
  const regex = /(363d3d373d3d3d363d73)([a-f0-9]{40})(5af43d82803e903d91602b57fd5bf3)/i;
  // Pattern minimal OZ v2
  const oz2Pattern = /^3d602d80600a3d3981f3$/i;
  if (code.match(regex)) return true;
  if (oz2Pattern.test(code)) return true;
  return false;
}

async function main() {
  const address = process.argv[2];
  if (!address) {
    console.log("Usage: node checkIfMinimalProxy.cjs <address>");
    process.exit(1);
  }

  const code = await provider.getCode(address);
  if (!code || code === "0x") {
    console.log(`${address} is EOA or empty`);
    return;
  }

  if (detectMinimalProxy(code)) {
    console.log(`${address} IS a Minimal Proxy (EIP-1167)`);
  } else {
    console.log(`${address} is NOT a Minimal Proxy (EIP-1167)`);
    // Analisi base del bytecode (prime 32 istruzioni)
    console.log("First 64 bytes of bytecode:", code.slice(0, 2 + 64 * 2));
    // Cerca delegatecall (opcodes: f4, fa)
    if (code.includes("f4") || code.includes("fa")) {
      console.log("Bytecode contains DELEGATECALL opcodes (f4/fa): possibile proxy custom o logica delegata.");
    } else {
      console.log("Bytecode does NOT contain DELEGATECALL opcodes in raw hex.");
    }
  }
}

main();
