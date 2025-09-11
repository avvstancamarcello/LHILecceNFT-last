const { ethers } = require("ethers");

const proxyAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
const provider = new ethers.providers.JsonRpcProvider("https://polygon-rpc.com");
const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

async function main() {
  const implRaw = await provider.getStorageAt(proxyAddress, IMPLEMENTATION_SLOT);
  const implementationAddress = "0x" + implRaw.slice(-40);
  console.log("Implementation address (from EIP-1967 slot):", implementationAddress);
}

main();
