/**
 * Script: getOwner.cjs
 * Mostra l'owner attuale di uno smart contract Ownable (OpenZeppelin).
 * npm install ethers@5
 * Usage: node getOwner.cjs <contract_address>
 */

const { ethers } = require("ethers");

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const OWNABLE_ABI = [
  "function owner() view returns (address)"
];

async function main() {
  const contractAddress = process.argv[2];

  if (!contractAddress) {
    console.log("Usage: node getOwner.cjs <contract_address>");
    process.exit(1);
  }

  const contract = new ethers.Contract(contractAddress, OWNABLE_ABI, provider);

  try {
    const owner = await contract.owner();
    console.log(`L'owner attuale del contratto ${contractAddress} è:\n${owner}`);
  } catch (e) {
    console.error("❌ Errore: il contratto non implementa la funzione owner() oppure l'indirizzo non è corretto.");
  }
}

main();
