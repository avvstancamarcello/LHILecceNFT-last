// Script di deploy per LHILecceNFTUpgradeable (proxy UUPS)
// Uso: npx hardhat run scripts/deployLHILecceNFT.js --network <network>

import pkg from "hardhat";
const { ethers, upgrades } = pkg;

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying LHILecceNFTUpgradeable with account:", deployer.address);

  const NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
  const uri = "https://gateway.pinata.cloud/ipfs/<YOUR_CONTRACT_URI_HASH>/{id}.json"; // <-- Sostituisci con il tuo hash IPFS
  const name = "LHI Lecce Token";
  const symbol = "LHILECCE";
  const contractURI = "https://gateway.pinata.cloud/ipfs/<YOUR_CONTRACT_URI_HASH>"; // <-- Sostituisci con il tuo hash IPFS

  const nft = await upgrades.deployProxy(NFT, [uri, name, symbol, contractURI], { initializer: "initialize" });
  await nft.deployed();
  console.log("✅ LHILecceNFTUpgradeable deployed to:", nft.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
