// scripts/upgradeLHILecceNFT.js
// Script Hardhat per aggiornare il proxy di LHILecceNFTUpgradeable alla nuova implementazione solo ERC-1155

import hardhat from "hardhat";
const { ethers, upgrades } = hardhat;

async function main() {
  // Inserisci l'indirizzo del proxy già deployato
  const proxyAddress = process.env.LHI_PROXY_ADDRESS || "INSERISCI_ADDRESS_PROXY";

  if (!proxyAddress || proxyAddress === "INSERISCI_ADDRESS_PROXY") {
    throw new Error("Devi specificare l'indirizzo del proxy in LHI_PROXY_ADDRESS o nello script!");
  }

  const Factory = await ethers.getContractFactory("LHILecceNFTUpgradeable");
  console.log("Eseguo upgrade del proxy:", proxyAddress);
  const upgraded = await upgrades.upgradeProxy(proxyAddress, Factory);
  await upgraded.deployed();
  console.log("Upgrade completato! Nuova implementation:", await upgrades.erc1967.getImplementationAddress(proxyAddress));
}


main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
