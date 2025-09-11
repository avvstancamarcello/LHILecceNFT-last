// scripts/scanDeployedContracts.cjs
require("dotenv").config();
const axios = require("axios");
const { ethers } = require("hardhat");

const account = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";

async function main() {
  console.log("🚀 Avvio scanner per account:", account);

  const apiKey = process.env.POLYGONSCAN_API_KEY;
  if (!apiKey) {
    console.error("❌ Devi aggiungere POLYGONSCAN_API_KEY al file .env");
    process.exit(1);
  }

  // 1. Ottieni tutti i contratti creati dall’account
  const url = `https://api.polygonscan.com/api?module=account&action=txlist&address=${account}&sort=asc&apikey=${apiKey}`;
  const res = await axios.get(url);
  if (res.data.status !== "1" || !res.data.result) {
    console.error("❌ Errore API: ", res.data.message);
    return;
  }
  const txs = res.data.result;

  if (!txs || txs.length === 0) {
    console.log("⚠️ Nessuna transazione trovata per questo account.");
    return;
  }

  // Filtra solo le tx di contract creation
  const creations = txs.filter(tx => tx.contractAddress && tx.contractAddress !== "0x0000000000000000000000000000000000000000");

  if (creations.length === 0) {
    console.log("⚠️ Nessun contratto creato trovato.");
    return;
  }

  console.log(`📜 Trovati ${creations.length} contratti creati dall'account.`);

  for (const c of creations) {
    const contractAddr = c.contractAddress;
    console.log(`\n🔎 Contratto creato: ${contractAddr}`);

    // 2. Controlla se è proxy leggendo lo slot EIP-1967
    const implSlot = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";
    const impl = await ethers.provider.getStorageAt(contractAddr, implSlot);
    const implAddr = ethers.utils.getAddress("0x" + impl.slice(26));

    if (implAddr === "0x0000000000000000000000000000000000000000") {
      console.log("   → ❌ Nessuna implementation trovata (forse deploy sbagliato o contratto non-proxy).");
    } else {
      console.log("   → ✅ Implementation trovata:", implAddr);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
