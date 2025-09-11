require('dotenv').config();
const { ethers } = require('ethers');

// CONFIGURA I PARAMETRI
const CONTRACT_ADDRESS = "TUO_CONTRACT_ADDRESS";
const ABI = [
  // Inserisci qui l'ABI della funzione che vuoi chiamare (es: grantRole)
  "function grantRole(bytes32 role, address account) external"
];

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL); // es: Alchemy, Infura, Quicknode
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// Parametri per grantRole
const ROLE = "0x0000000000000000000000000000000000000000000000000000000000000000"; // admin role
const ACCOUNT = "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5"; // tuo address o altro

async function main() {
  const tx = await contract.grantRole(
    ROLE,
    ACCOUNT,
    {
      gasLimit: 300000, // Qui imposti tu il gas limit che vuoi
      gasPrice: ethers.parseUnits("30", "gwei"), // Qui imposti il gas price che vuoi
    }
  );
  console.log("Transaction sent! Hash:", tx.hash);
  const receipt = await tx.wait();
  console.log("Transaction mined in block:", receipt.blockNumber);
}

main().catch(console.error);
