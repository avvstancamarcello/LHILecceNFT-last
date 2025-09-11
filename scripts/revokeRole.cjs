/**
 * Script: revokeRole.cjs
 * Revoca un ruolo AccessControl a un address su un contratto via proxy.
 * Richiede dotenv e ethers v5.
 * 
 * Usage:
 * 1. Crea un file .env nella stessa cartella con la riga:
 *    PRIVATE_KEY=la_tua_chiave_privata_senza_0x
 * 2. node revokeRole.cjs <proxy_address> <role_bytes32> <address_to_revoke>
 *    es: node revokeRole.cjs 0x97C253D8242bB91dFDDC410434e74c456590f756 0x1effbbff9c66c5e59634f24fe842750c60d18891155c32dd155fc2d661a4c86d 0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5
 */

require("dotenv").config();
const { ethers } = require("ethers");

// CONFIGURA IL TUO RPC POLYGON (puoi cambiare con il tuo endpoint da provider)
const RPC_URL = "https://polygon-rpc.com/";

const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
const PRIVATE_KEY = process.env.PRIVATE_KEY.startsWith("0x") ? process.env.PRIVATE_KEY : "0x" + process.env.PRIVATE_KEY;
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// ABI minima per AccessControl
const ACCESS_CONTROL_ABI = [
  "function revokeRole(bytes32 role, address account) external",
];

async function main() {
  const [proxyAddress, role, targetAddress] = process.argv.slice(2);

  if (!proxyAddress || !role || !targetAddress) {
    console.log("Usage: node revokeRole.cjs <proxy_address> <role_bytes32> <address_to_revoke>");
    process.exit(1);
  }

  const contract = new ethers.Contract(proxyAddress, ACCESS_CONTROL_ABI, wallet);

  try {
    const tx = await contract.revokeRole(role, targetAddress);
    console.log(`Transazione inviata! Hash: ${tx.hash}`);
    console.log("In attesa di conferma...");
    await tx.wait();
    console.log(`✅ Ruolo revocato con successo a ${targetAddress} per il ruolo ${role} su ${proxyAddress}`);
  } catch (e) {
    console.error("❌ Errore durante la revoca del ruolo:", e.message || e);
  }
}

main();
