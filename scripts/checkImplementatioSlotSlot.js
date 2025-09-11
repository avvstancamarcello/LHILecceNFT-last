const { ethers } = require("ethers");

const proxyAddress = "0x8AeE9ef3996Ff4C4BA72393E8a88DB6Fef27dD42";
const provider = new ethers.providers.JsonRpcProvider("https://polygon-rpc.com");
const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

async function main() {
  const implRaw = await provider.getStorageAt(proxyAddress, IMPLEMENTATION_SLOT);
  const implementationAddress = "0x" + implRaw.slice(-40);
  console.log("Implementation address (from EIP-1967 slot):", implementationAddress);
}

main();
