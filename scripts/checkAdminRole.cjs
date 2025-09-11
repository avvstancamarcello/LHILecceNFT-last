// checkAdminRole.cjs
const { ethers } = require("ethers");

// Configura qui il tuo provider
const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

// ABI minima per AccessControl
const abi = [
  "function hasRole(bytes32 role, address account) view returns (bool)"
];

// Indirizzo del contratto (implementation o proxy, a seconda di dove gestisci i ruoli)
const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
// Address da verificare
const addressToCheck = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D"; // <-- Cambia se vuoi

async function main() {
  const contract = new ethers.Contract(contractAddress, abi, provider);
  const DEFAULT_ADMIN_ROLE = ethers.constants.HashZero;
  const isAdmin = await contract.hasRole(DEFAULT_ADMIN_ROLE, addressToCheck);
  console.log(`L'address ${addressToCheck} ha DEFAULT_ADMIN_ROLE?`, isAdmin);
}

main().catch(console.error);
