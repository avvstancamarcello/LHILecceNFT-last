// scripts/prepareUpgradeERC20Hybrid.js
// Prepara e stampa la nuova implementation per audit prima dell'upgrade del proxy
import hardhat from "hardhat";
const { ethers, upgrades } = hardhat;

async function main() {
  const Factory = await ethers.getContractFactory("LHILecceNFTUpgradeable");
  console.log("Preparazione implementation per upgrade...");
  const impl = await upgrades.prepareUpgrade(process.env.LHI_PROXY_ADDRESS || "0x0000000000000000000000000000000000000000", Factory);
  console.log("Nuova implementation preparata:", impl);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
