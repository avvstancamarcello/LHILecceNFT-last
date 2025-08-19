// Script Hardhat per aggiornare la contractURI on-chain su LHILecceNFTUpgradeable
// Uso: npx hardhat run scripts/setContractURI.js --network <network>
// Richiede: l'address del contratto già deployato e la nuova contractURI (es. IPFS)

const { ethers, upgrades } = require("hardhat");

// CONFIGURA QUI
const CONTRACT_ADDRESS = "0xYourDeployedContractAddress"; // <-- Inserisci l'address del proxy
const NEW_CONTRACT_URI = "https://gateway.pinata.cloud/ipfs/Qm..."; // <-- Inserisci la nuova contractURI

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Impostazione contractURI su:", CONTRACT_ADDRESS);
  console.log("Nuova contractURI:", NEW_CONTRACT_URI);
  const NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
  const nft = NFT.attach(CONTRACT_ADDRESS);
  const tx = await nft.setContractURI(NEW_CONTRACT_URI);
  await tx.wait();
  console.log("✅ contractURI aggiornata on-chain!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
