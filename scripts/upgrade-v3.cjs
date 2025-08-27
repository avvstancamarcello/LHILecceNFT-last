// scripts/upgrade-v3.cjs
const { ethers, upgrades } = require("hardhat");
require("dotenv").config();

/**
 * UPGRADE UUPS alla V3 con chiamata opzionale a initializeV3(...) (reinitializer(3)).
 *
 * NOTE:
 * - Sostituisci PROXY_ADDRESS con l’indirizzo del tuo proxy già deployato.
 * - Personalizza gli argomenti di initializeV3(...) se vuoi chiamarlo durante l’upgrade.
 * - Se non vuoi chiamare initializeV3, commenta la sezione `call`.
 */
async function main() {
  // === CONFIG DA PERSONALIZZARE ===
  const PROXY_ADDRESS = "0xF96ab75dEf75945e3E4a62E918468d49DaC97598"; // <--- Sostituisci
  const newWithdrawWallet = "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5"; // <--- Sostituisci (non zero address)
  const defaultPriceIds = [0, 100]; // esempi: id=0 (fungibile), id=100 (NFT)
  const defaultPriceWei = [
  ethers.utils.parseEther("0.001"), // prezzo id=0 in wei
  ethers.utils.parseEther("0.01"),  // prezzo id=100 in wei
  ];
  const defaultPriceCurrency = ["MATIC", "MATIC"];

  // == 1) Recupera il contract factory della V3 ==
  const V3Factory = await ethers.getContractFactory("LHILecceNFTV3Upgradeable");

  // == 2) Esegui l’upgrade UUPS del proxy ==
  // Opzione A: Upgrade con call al reinitializer(3) (consigliato al primo passaggio a V3)
  const proxy = await upgrades.upgradeProxy(PROXY_ADDRESS, V3Factory, {
  kind: "transparent",
  call: {
    fn: "initializeV3",
    args: [newWithdrawWallet, defaultPriceIds, defaultPriceWei, defaultPriceCurrency],
  },
});
  console.log("Upgrade eseguito con successo! Nuovo proxy address:", proxy.target ?? proxy.address ?? PROXY_ADDRESS);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Errore durante l'upgrade:", error);
    process.exit(1);
  });
