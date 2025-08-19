// Script per fissare il valore massimo di mint per tokenId 100
// Uso: npx hardhat run scripts/setMaxMintValue.js --network <network>
// Richiede: PRIVATE_KEY, CONTRACT_ADDRESS, MAX_VALUE_WEI e CURRENCY in .env

import { ethers } from "hardhat";
import dotenv from "dotenv";
dotenv.config();

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS; // Inserisci qui o in .env
const MAX_VALUE_WEI = process.env.MAX_VALUE_WEI; // Inserisci qui o in .env
const CURRENCY = process.env.CURRENCY || "EUR";

async function main() {
  if (!CONTRACT_ADDRESS || !MAX_VALUE_WEI) {
    throw new Error("Devi specificare CONTRACT_ADDRESS e MAX_VALUE_WEI nelle env!");
  }
  const [deployer] = await ethers.getSigners();
  const NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
  const nft = NFT.attach(CONTRACT_ADDRESS);

  const tx = await nft.setTokenID100maxValue(MAX_VALUE_WEI, CURRENCY);
  await tx.wait();
  console.log(`✅ Valore massimo mint tokenId 100 fissato a ${MAX_VALUE_WEI} wei (${CURRENCY})`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
