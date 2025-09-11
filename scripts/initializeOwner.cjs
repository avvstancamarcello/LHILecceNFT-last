// scripts/initializeOwner.cjs
require("dotenv").config();
const { ethers, upgrades } = require("hardhat");

async function main() {
  const implementationAddress = "0x44b0e3a8c8611e50cf30f5b27b51d0ff8e47450c";
  const ownerAddress = process.env.OWNER_WALLET;

  const [signer] = await ethers.getSigners();
  const contract = await ethers.getContractAt("contracts/LHILecceNFTV3Upgradeable.sol:LHILecceNFTV3Upgradeable", implementationAddress, signer);

  console.log("🚀 Inizializzo l'ownership del contratto di implementazione...");
  console.log(`Indirizzo del contratto: ${implementationAddress}`);
  console.log(`Nuovo proprietario: ${ownerAddress}`);
  console.log(`Esecuzione con account: ${signer.address}`);

  const creatorWalletAddress = "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5";
  const baseURI = "ipfs://bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/";
  const royaltyFee = 500;
  const tx = await contract.initialize(ownerAddress, creatorWalletAddress, baseURI, royaltyFee);

  console.log("✅ Transazione inviata. Attendere conferma...");
  console.log(`Hash della transazione: ${tx.hash}`);

  await tx.wait();
  console.log("🎉 Ownership del contratto di implementazione aggiornata con successo!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
