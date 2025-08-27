// scripts/checkApiKey.cjs
require("dotenv").config();
const axios = require("axios");

async function main() {
  const apiKey = process.env.POLYGONSCAN_API_KEY;

  if (!apiKey) {
    console.error("❌ Errore: POLYGONSCAN_API_KEY non trovata nel file .env.");
    return;
  }

  // Utilizza un endpoint di Etherscan per testare l'API key multichain
  const testUrl = `https://api.etherscan.io/api?module=stats&action=tokensupply&contractaddress=0x0000000000000000000000000000000000001010&apikey=${apiKey}`;

  console.log("🚀 Verifico la validità di POLYGONSCAN_API_KEY su Etherscan...");
  console.log(`URL test: ${testUrl}`);

  try {
    const res = await axios.get(testUrl);

    if (res.data.status === "1") {
      console.log("✅ Successo! La tua API key è valida su Etherscan.");
    } else {
      console.error("❌ Fallimento! La tua API key non è valida su Etherscan.");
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
