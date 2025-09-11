require('dotenv').config();
const { ethers } = require('ethers');

// ethers v5: il provider si crea così!
const provider = new ethers.providers.JsonRpcProvider(process.env.POLYGON_RPC_URL);

const CONTRACT_ADDRESS = "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";
const ABI = [
  "function grantRole(bytes32 role, address account) external"
];

const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, wallet);

// Parametri per grantRole
const ROLE = "0x0000000000000000000000000000000000000000000000000000000000000000";
const ACCOUNT = "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5";

async function main() {
  const tx = await contract.grantRole(
    ROLE,
    ACCOUNT,
    {
      gasLimit: 300000,
      gasPrice: ethers.utils.parseUnits("30", "gwei")
    }
  );
  console.log("Transaction sent! Hash:", tx.hash);
  const receipt = await tx.wait();
  console.log("Transaction mined in block:", receipt.blockNumber);
}

main().catch(console.error);
