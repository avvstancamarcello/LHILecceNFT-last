// Script per aggiornare il prezzo di mint del tokenId 100 o del token LHISA
// Uso: npx hardhat run scripts/updatePrice.js --network <network>
// Richiede: PRIVATE_KEY, CONTRACT_ADDRESS, nuovo prezzo e simbolo valuta

import { ethers } from "hardhat";
import dotenv from "dotenv";
dotenv.config();

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS; // Inserisci qui o in .env
const NEW_PRICE_WEI = process.env.NEW_PRICE_WEI; // Inserisci qui o in .env
const CURRENCY = process.env.CURRENCY || "EUR"; // EUR, USD, GBP
const UPDATE_TYPE = process.env.UPDATE_TYPE || "mint"; // "mint" o "token"

async function main() {
  if (!CONTRACT_ADDRESS || !NEW_PRICE_WEI) {
    throw new Error("Devi specificare CONTRACT_ADDRESS e NEW_PRICE_WEI nelle env!");
  }
  const [deployer] = await ethers.getSigners();
  const NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
  const nft = NFT.attach(CONTRACT_ADDRESS);

  if (UPDATE_TYPE === "mint") {
    const tx = await nft.setMintPrice100(NEW_PRICE_WEI, CURRENCY);
    await tx.wait();
    console.log(`✅ Prezzo mint tokenId 100 aggiornato a ${NEW_PRICE_WEI} wei (${CURRENCY})`);
  } else if (UPDATE_TYPE === "token") {
    const tx = await nft.setTokenPriceEur(NEW_PRICE_WEI, CURRENCY);
    await tx.wait();
    console.log(`✅ Prezzo LHISA aggiornato a ${NEW_PRICE_WEI} wei (${CURRENCY})`);
  } else {
    throw new Error("UPDATE_TYPE deve essere 'mint' o 'token'");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
