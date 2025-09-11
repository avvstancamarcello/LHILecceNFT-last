const hre = require("hardhat");

async function main() {
  const contractAddress = "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";
  const ownerWallet = "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5";

  // Prova con Ownable
  try {
    const ownableAbi = ["function owner() view returns (address)"];
    const contractOwnable = new hre.ethers.Contract(contractAddress, ownableAbi, hre.ethers.provider);
    const owner = await contractOwnable.owner();
    console.log("❗️Owner (Ownable):", owner, owner.toLowerCase() === ownerWallet.toLowerCase() ? "✅ Sei owner" : "⛔️ Non sei owner");
  } catch (e) {
    console.log("Il contratto non sembra Ownable o la funzione owner() non è disponibile.");
  }

  // Prova con AccessControl
  try {
    const accessControlAbi = ["function hasRole(bytes32, address) view returns (bool)"];
    const contractAC = new hre.ethers.Contract(contractAddress, accessControlAbi, hre.ethers.provider);
    const DEFAULT_ADMIN_ROLE = "0x0000000000000000000000000000000000000000000000000000000000000000";
    const isAdmin = await contractAC.hasRole(DEFAULT_ADMIN_ROLE, ownerWallet);
    console.log("❗️Admin (AccessControl):", isAdmin ? "✅ Sei admin" : "⛔️ Non sei admin");
  } catch (e) {
    console.log("AccessControl non disponibile o funzione hasRole() non trovata.");
  }
}

main();
