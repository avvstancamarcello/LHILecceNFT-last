/**
 * Script: probeContractFunctions.cjs
 * Verifica la presenza di funzioni owner(), AccessControl e ERC20/Spender in un contratto.
 * npm install ethers@5
 * Usage: node probeContractFunctions.cjs <contract_address>
 */

const { ethers } = require("ethers");

const RPC_URL = "https://polygon-rpc.com/"; // Cambia se serve
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const ABI_PROBE = [
  // Ownable
  "function owner() view returns (address)",
  // AccessControl
  "function hasRole(bytes32,address) view returns (bool)",
  "function grantRole(bytes32,address)",
  "function revokeRole(bytes32,address)",
  "function getRoleAdmin(bytes32) view returns (bytes32)",
  // ERC20 - spender related
  "function approve(address,uint256) returns (bool)",
  "function allowance(address,address) view returns (uint256)",
  "function transferFrom(address,address,uint256) returns (bool)"
];

async function main() {
  const address = process.argv[2];
  if (!address) {
    console.log("Usage: node probeContractFunctions.cjs <contract_address>");
    process.exit(1);
  }

  const contract = new ethers.Contract(address, ABI_PROBE, provider);

  // Check Ownable
  let hasOwner = false;
  try {
    await contract.owner();
    hasOwner = true;
  } catch {}

  // Check AccessControl
  let hasAccessControl = false;
  try {
    await contract.hasRole(ethers.constants.HashZero, address);
    hasAccessControl = true;
  } catch {}

  // Check ERC20 spender
  let hasERC20 = false;
  try {
    // Dummy call, will revert, but lets us know if function exists
    await contract.allowance(address, address);
    hasERC20 = true;
  } catch {}

  console.log(`Risultato scansione su ${address}:`);
  if (hasOwner)      console.log("- owner() presente (Ownable)");
  if (hasAccessControl) console.log("- Funzioni AccessControl presenti");
  if (hasERC20)      console.log("- Funzioni tipiche ERC20 presenti (spender, allowance, approve)");

  if (!hasOwner && !hasAccessControl && !hasERC20)
    console.log("⚠️  Nessuna delle funzioni standard rilevata. Contratto probabilmente custom/non-standard.");
}

main();
