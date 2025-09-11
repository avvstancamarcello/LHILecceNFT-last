// checkOwner.cjs
const { ethers } = require("ethers");

// Configura qui il tuo provider
const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

// ABI minimale per Ownable
const abi = [
  "function owner() view returns (address)"
];

// Indirizzo del contratto da verificare
const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";

async function main() {
  const contract = new ethers.Contract(contractAddress, abi, provider);
  const owner = await contract.owner();
  console.log("Owner:", owner);
}

main().catch(console.error);
