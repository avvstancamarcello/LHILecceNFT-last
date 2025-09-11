const { ethers } = require("ethers");
const address = "0x514efc732cc787fb19c90d01edaf5a79d7e2385d"; // tutto minuscolo
try {
  const checksumAddress = ethers.utils.getAddress(address);
  console.log("Indirizzo checksum valido:", checksumAddress);
} catch (e) {
  console.error("Indirizzo non valido:", e.message);
}
