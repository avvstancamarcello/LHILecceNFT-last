const { ethers } = require("ethers");
require("dotenv").config();

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";

// Possibili nomi della funzione
const candidates = [
  "function tokenManager() view returns (address)",
  "function getTokenManager() view returns (address)",
  "function token_manager() view returns (address)",
  "function tokenManagerAddress() view returns (address)",
  "function tokenmanager() view returns (address)",
  "function tokenmanageraddress() view returns (address)",
  "function TOKEN_MANAGER() view returns (address)",
  // Funzioni proxy standard
  "function implementation() view returns (address)",
  "function getImplementation() view returns (address)",
];

async function main() {
  for (const fn of candidates) {
    try {
      const abi = [fn];
      const contract = new ethers.Contract(contractAddress, abi, provider);
      const fnName = fn.match(/function\s+([^\(]+)/)[1];
      const result = await contract[fnName]();
      console.log(`${fnName}: ${result}`);
    } catch (e) {
      // fallisce => funzione non esiste o revert
    }
  }
}

main();
