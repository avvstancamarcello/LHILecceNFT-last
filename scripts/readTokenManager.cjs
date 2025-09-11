const { ethers } = require("ethers");
require("dotenv").config();

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";

// ABI minimal per leggere la funzione tokenManager()
// Cambia il nome se la funzione si chiama diversamente!
const abi = [
  "function tokenManager() view returns (address)"
];

async function main() {
  const contract = new ethers.Contract(contractAddress, abi, provider);
  const tokenManagerAddress = await contract.tokenManager();
  console.log("Token Manager Address:", tokenManagerAddress);
}

main().catch(console.error);
