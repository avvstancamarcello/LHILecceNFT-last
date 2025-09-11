// scripts/deployCheckRoles.js
const hre = require("hardhat");

async function main() {
  const lhisa_nft_address = "0xF96ab75dEf75945e3E4a62E918468d49DaC97598"; // <-- Inserisci qui l'indirizzo del contratto NFT

  const CheckRoles = await hre.ethers.getContractFactory("CheckRoles");
  const checkRoles = await CheckRoles.deploy(lhisa_nft_address);

  await checkRoles.deployed();

  console.log("CheckRoles deployed to:", checkRoles.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
