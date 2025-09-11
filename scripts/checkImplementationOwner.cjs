/**
 * Script: checkImplementationOwner.cjs
 * Verifica l'owner di una implementation Ownable (OpenZeppelin o simili).
 * npm install ethers@5
 * Usage: node checkImplementationOwner.cjs <implementation_address> <wallet_address>
 */

const { ethers } = require("ethers");

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

// ABI minima per chiamare owner()
const OWNABLE_ABI = [
  "function owner() view returns (address)"
];

async function main() {
  const implementation = process.argv[2];
  const wallet = process.argv[3];

  if (!implementation || !wallet) {
    console.log("Usage: node checkImplementationOwner.cjs <implementation_address> <wallet_address>");
    process.exit(1);
  }

  const contract = new ethers.Contract(implementation, OWNABLE_ABI, provider);
  try {
    const owner = await contract.owner();
    console.log(`Implementation owner: ${owner}`);
    if (owner.toLowerCase() === wallet.toLowerCase()) {
      console.log(`✅ ${wallet} IS the owner of implementation ${implementation}`);
    } else {
      console.log(`❌ ${wallet} is NOT the owner of implementation ${implementation}`);
    }
  } catch (e) {
    console.log("Errore: la funzione owner() non è disponibile su questo contract oppure il contract non è Ownable.");
  }
}

main();
