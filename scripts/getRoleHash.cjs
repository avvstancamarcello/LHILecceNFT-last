/**
 * Script: getRoleHash.cjs
 * Calcola l'hash bytes32 di un ruolo AccessControl da una stringa (es: "MINTER_ROLE").
 * Uso:
 *   node getRoleHash.cjs MINTER_ROLE
 *   node getRoleHash.cjs ADMIN_ROLE
 *   node getRoleHash.cjs "QUALSIASI_STRINGA"
 */

const { ethers } = require("ethers");

const roleString = process.argv[2];

if (!roleString) {
  console.log("Usage: node getRoleHash.cjs <ROLE_NAME>");
  process.exit(1);
}

const roleHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(roleString));

console.log(`\nRuolo: "${roleString}"`);
console.log(`Hash bytes32: ${roleHash}\n`);
