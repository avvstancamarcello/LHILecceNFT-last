const { ethers } = require("ethers");
require("dotenv").config();

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const abi = [
  "function grantRole(bytes32 role, address account)"
];

const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
// SOSTITUISCI questo address con quello che vuoi davvero abilitare come admin
const addressToGrant = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";

const privateKey = process.env.PRIVATE_KEY;
if (!privateKey) {
  throw new Error("PRIVATE_KEY non trovata! Correggi il file .env.");
}
const wallet = new ethers.Wallet(privateKey, provider);

async function main() {
  const contract = new ethers.Contract(contractAddress, abi, wallet);
  const DEFAULT_ADMIN_ROLE = ethers.constants.HashZero;
  const tx = await contract.grantRole(
    DEFAULT_ADMIN_ROLE,
    addressToGrant,
    {
      maxPriorityFeePerGas: ethers.utils.parseUnits("30", "gwei"),
      maxFeePerGas: ethers.utils.parseUnits("40", "gwei"),
    }
  );
  console.log("Transazione inviata:", tx.hash);
  await tx.wait();
  console.log(`Ruolo DEFAULT_ADMIN_ROLE assegnato a ${addressToGrant}`);
}

main().catch(console.error);
