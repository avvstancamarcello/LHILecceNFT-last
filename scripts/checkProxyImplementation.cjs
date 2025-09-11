const { ethers } = require("ethers");
const provider = new ethers.providers.JsonRpcProvider("https://polygon-rpc.com/");
const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";
const proxyAddress = "0x02377434f577ea8A4bb41107D07c52f986B5e03f";
async function main() {
  const impl = await provider.getStorageAt(proxyAddress, IMPLEMENTATION_SLOT);
  const implAddress = "0x" + impl.slice(-40);
  console.log("Implementation address:", implAddress);
}
main();
