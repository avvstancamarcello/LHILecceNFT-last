// scripts/readProxyAndImplementation.js
const { ethers, upgrades } = require("hardhat");

async function main() {
  const provider = ethers.provider;
  const deployer = (await ethers.getSigners())[0];
  console.log("Scanner avviato con account:", deployer.address);

  // 🔹 Slot standard EIP-1967 dove è memorizzato l’implementation
  const IMPLEMENTATION_SLOT = 
    "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

  // Lista di proxy noti: qui puoi aggiungere manualmente quelli che vuoi controllare
  const proxies = [
    "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5", // <-- esempio: tuo account
    // aggiungi altri proxy se li conosci
  ];

  for (const proxy of proxies) {
    try {
      const impl = await provider.getStorageAt(proxy, IMPLEMENTATION_SLOT);
      const implAddress = ethers.utils.getAddress("0x" + impl.slice(26));
      console.log(`🔎 Proxy: ${proxy}`);
      console.log(`   → Implementation: ${implAddress}`);
    } catch (err) {
      console.error(`Errore nel leggere il proxy ${proxy}:`, err.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
