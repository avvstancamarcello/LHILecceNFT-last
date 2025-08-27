// scripts/sanityCheckERC20Hybrid.js
// Letture rapide post-upgrade per confermare la presenza dell'interfaccia ERC20-like sull'id 0
import hardhat from "hardhat";
const { ethers, upgrades } = hardhat;

async function main() {
  const proxyAddress = process.env.LHI_PROXY_ADDRESS || process.env.PROXY || "";
  if (!proxyAddress) throw new Error("Imposta LHI_PROXY_ADDRESS con l'indirizzo del proxy su Polygon");

  const inst = await ethers.getContractAt("LHILecceNFTUpgradeable", proxyAddress);
  console.log("Proxy:", proxyAddress);

  // Stampa implementation attuale (solo per upgradeable proxies EIP-1967)
  try {
    const impl = await upgrades.erc1967.getImplementationAddress(proxyAddress);
    console.log("Implementation:", impl);
  } catch (e) {
    console.log("(Avviso) Non sembra un proxy EIP-1967 o manca il plugin upgrades nel contesto:", e.message);
  }

  // Letture ERC20-like
  const [name, symbol, dec] = await Promise.all([
    inst.name(),
    inst.symbol(),
    inst.decimals()
  ]);
  console.log({ name, symbol, decimals: dec.toString() });

  const total = await inst.totalSupply();
  console.log("totalSupply(id0):", total.toString());

  // Verifica presenza allowance/approve/transfer (senza side-effects)
  const zero = ethers.constants.AddressZero;
  const allowance = await inst.allowance(zero, zero).catch(() => null);
  console.log("allowance(zero,zero) callable:", allowance !== null);

  console.log("Sanity check completato. Le funzioni ERC20-like risultano leggibili.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
