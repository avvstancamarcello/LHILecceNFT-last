/**
 * Script: probeContractFunctionsAndSignatures.cjs
 * Rileva la presenza delle funzioni owner(), AccessControl, ERC20/spender,
 * e stampa la lista delle signature di tutte le funzioni trovate nel contratto.
 * npm install ethers@5
 * Usage: node probeContractFunctionsAndSignatures.cjs <contract_address>
 */

const { ethers } = require("ethers");

// ABI generica con le funzioni più comuni da testare
const ABI_PROBE = [
  // Ownable
  "function owner() view returns (address)",
  // AccessControl
  "function hasRole(bytes32,address) view returns (bool)",
  "function grantRole(bytes32,address)",
  "function revokeRole(bytes32,address)",
  "function getRoleAdmin(bytes32) view returns (bytes32)",
  // ERC20
  "function approve(address,uint256) returns (bool)",
  "function allowance(address,address) view returns (uint256)",
  "function transferFrom(address,address,uint256) returns (bool)",
  "function transfer(address,uint256) returns (bool)",
  "function balanceOf(address) view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function symbol() view returns (string)",
  "function name() view returns (string)",
  "function decimals() view returns (uint8)"
];

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

async function main() {
  const address = process.argv[2];
  if (!address) {
    console.log("Usage: node probeContractFunctionsAndSignatures.cjs <contract_address>");
    process.exit(1);
  }

  const contract = new ethers.Contract(address, ABI_PROBE, provider);

  // Check Ownable
  let hasOwner = false;
  try {
    await contract.owner();
    hasOwner = true;
  } catch {}

  // Check AccessControl
  let hasAccessControl = false;
  try {
    await contract.hasRole(ethers.constants.HashZero, address);
    hasAccessControl = true;
  } catch {}

  // Check ERC20 spender
  let hasERC20 = false;
  try {
    await contract.allowance(address, address);
    hasERC20 = true;
  } catch {}

  console.log(`Risultato scansione su ${address}:`);
  if (hasOwner)         console.log("- owner() presente (Ownable)");
  if (hasAccessControl) console.log("- Funzioni AccessControl presenti");
  if (hasERC20)         console.log("- Funzioni tipiche ERC20 presenti (spender, allowance, approve)");

  // Stampa tutte le funzioni rilevabili tramite l'ABI
  console.log("\nSignature funzioni standard rilevate:");
  ABI_PROBE.forEach(sig => {
    try {
      const fragment = ethers.utils.Fragment.from(sig);
      if (typeof contract[fragment.name] === "function") {
        console.log(`- ${sig}`);
      }
    } catch {}
  });

  // Stampa tutte le function selectors presenti on-chain (bytecode)
  console.log("\nTutte le selector di funzione trovate nel bytecode:");
  const bytecode = await provider.getCode(address);
  if (!bytecode || bytecode === "0x") {
    console.log("⚠️  Nessun codice trovato a questo indirizzo.");
    process.exit(1);
  }

  // Estrae tutte le selector (metodo semplice: cerca pattern 0x....... in bytecode)
  // Più robusto: usa ethers.utils.Interface per decodificare i fragment disponibili
  const selectors = new Set();
  const re = /8063([0-9a-fA-F]{8})/g; // pattern PUSH4 selector
  let match;
  while ((match = re.exec(bytecode)) !== null) {
    selectors.add("0x" + match[1]);
  }
  if (selectors.size === 0) {
    console.log("Nessuna selector trovata nel bytecode.");
  } else {
    for (const sel of selectors) {
      console.log("- " + sel);
    }
  }

  // Bonus: stampa le signature leggibili se disponibili da etherscan (opzionale)
  console.log("\nPer le signature leggibili, puoi usare https://4byte.directory/ oppure etherscan funzione 'Decode Input Data'.");
}

main();
