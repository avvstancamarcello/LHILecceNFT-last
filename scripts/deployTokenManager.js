// Script di deploy per LHITokenManager (proxy upgradeable)
// Uso: npx hardhat run scripts/deployTokenManager.js --network polygon
// Imposta gli address dei token supportati (usdc, usdt, dai, weth) oppure usa AddressZero se non vuoi supportarli subito

import pkg from "hardhat";
const { ethers, upgrades } = pkg;

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying LHITokenManager with account:", deployer.address);

  // Sostituisci questi address con quelli reali su Polygon, se vuoi supportare pagamenti in stablecoin/weth
  const usdc = ethers.constants.AddressZero;
  const usdt = ethers.constants.AddressZero;
  const dai = ethers.constants.AddressZero;
  const weth = ethers.constants.AddressZero;

  const TokenManager = await ethers.getContractFactory("LHITokenManager");
  const manager = await upgrades.deployProxy(TokenManager, [usdc, usdt, dai, weth], { initializer: "initialize" });
  await manager.deployed();
  console.log("✅ LHITokenManager deployed to:", manager.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
