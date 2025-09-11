/**
 * Script: checkProxyAdmin.cjs
 * Verifica l'admin di un proxy EIP-1967 (OpenZeppelin Transparent Proxy).
 * npm install ethers@5
 * Usage: node checkProxyAdmin.cjs <proxy_address> [wallet_address]
 * Se fornisci anche il wallet_address, lo script dirà se è admin.
 */

const { ethers } = require("ethers");

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

// Slot EIP-1967 per l'admin
const ADMIN_SLOT = "0xb53127684a568b3173ae13b9f8a6016cc2b0d1c0a484b1e0e5a4b3e0da3e7f3a";

async function main() {
  const proxy = process.argv[2];
  const wallet = process.argv[3];

  if (!proxy) {
    console.log("Usage: node checkProxyAdmin.cjs <proxy_address> [wallet_address]");
    process.exit(1);
  }

  const raw = await provider.getStorageAt(proxy, ADMIN_SLOT);
  const admin = ethers.utils.getAddress("0x" + raw.slice(-40));
  console.log(`Proxy admin: ${admin}`);

  if (wallet) {
    if (admin.toLowerCase() === wallet.toLowerCase()) {
      console.log(`✅ ${wallet} IS the admin of the proxy ${proxy}`);
    } else {
      console.log(`❌ ${wallet} is NOT the admin of the proxy ${proxy}`);
    }
  }

  if (admin === "0x0000000000000000000000000000000000000000") {
    console.log("⚠️  Il proxy è adminless: non è più aggiornabile!");
  }
}

main();
