// scripts/checkBalance.cjs
require("dotenv").config();
const axios = require("axios");
const { ethers } = require("hardhat");

async function main() {
  const accountAddress = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D"; // Il tuo indirizzo wallet
  const apiKey = process.env.POLYGONSCAN_API_KEY;

  if (!apiKey) {
    console.error("❌ Errore: POLYGONSCAN_API_KEY non trovata nel file .env.");
    return;
  }

  // Endpoint alternativo per ottenere il saldo del wallet nel caso di server down
  const url = `https://api.polygonscan.com/api?module=account&action=balance&address=${accountAddress}&apikey=${apiKey}`;

  console.log("🚀 Verifico il saldo del wallet...");
  console.log(`URL test: ${url}`);

  try {
    const res = await axios.get(url);

    if (res.data.status === "1") {
      const balanceWei = res.data.result;
      const balanceMatic = ethers.utils.formatEther(balanceWei);
      console.log(`✅ Successo! Il saldo del tuo wallet è: ${balanceMatic} MATIC`);
    } else {
      console.error("❌ Fallimento! Non è stato possibile ottenere il saldo del wallet.");
      console.error("Messaggio API:", res.data.message);
    }
  } catch (error) {
    console.error("❌ Errore nella richiesta:", error.message);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
