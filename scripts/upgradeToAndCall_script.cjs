const { ethers } = require("ethers");
require("dotenv").config();

const PRIVATE_KEY = process.env.PRIVATE_KEY;
if (!PRIVATE_KEY) {
  throw new Error("PRIVATE_KEY non trovata in .env!");
}

const POLYGON_RPC = process.env.POLYGON_RPC || "https://polygon-rpc.com";
const provider = new ethers.providers.JsonRpcProvider(POLYGON_RPC);
const signer = new ethers.Wallet(PRIVATE_KEY, provider);

const proxyAddress = "0x02377434f577ea8a4bb41107d07c52f986b5e03f";
const rawData = "0x686baf8e00000000000000000000000000000000000000000000000000000000000000200000000000000000000000000000000000000000000000000000000000000043697066733a2f2f6261667962656965703633676a6a37636f6f3568766871376476686d6a70366b326d6a716e6d3261377a7168616e766a3473706f6b7265647476792f0000000000000000000000000000000000000000000000000000000000";

async function main() {
  // Verifica connettività e dati di base
  try {
    const net = await provider.getNetwork();
    console.log(`Connesso a network: ${net.name} (chainId: ${net.chainId})`);
    const address = await signer.getAddress();
    const balance = await provider.getBalance(address);
    console.log(`Wallet: ${address} - Balance: ${ethers.utils.formatEther(balance)} ETH`);
  } catch (e) {
    console.error("Errore nella connessione o nel recupero dati di base:", e);
    process.exit(1);
  }

  // Invia la transazione
  try {
    console.log("Invio transazione...");
    const tx = {
      to: proxyAddress,
      data: rawData,
      gasLimit: 1000000
    };

    const txResponse = await signer.sendTransaction(tx);
    console.log("Tx hash:", txResponse.hash);
    console.log("Attendo conferma del mining della transazione...");
    const receipt = await txResponse.wait(); // Attende la conferma del blocco
    if (receipt.status === 1) {
      console.log("Transazione confermata con successo! Block:", receipt.blockNumber);
    } else {
      console.error("Attenzione! La transazione è stata inclusa ma non ha avuto successo (status 0).");
    }
    console.log("Ricevuta:", receipt);
  } catch (e) {
    console.error("Errore durante l'invio o la conferma della transazione:", e);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error("Errore generale:", e);
  process.exit(1);
});
