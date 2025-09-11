/**
 * Script: getRoleStatus.cjs
 * Verifica se un address possiede un certo ruolo AccessControl su un contratto proxy.
 * Mostra anche chi è l'admin di quel ruolo.
 * 
 * Usage:
 *   node getRoleStatus.cjs <proxy_address> <role_bytes32> <address_to_check>
 */

const { ethers } = require("ethers");

const RPC_URL = "https://polygon-rpc.com/";
const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const ACCESS_CONTROL_ABI = [
  "function hasRole(bytes32 role, address account) view returns (bool)",
  "function getRoleAdmin(bytes32 role) view returns (bytes32)"
];

async function main() {
  const [proxyAddress, role, addressToCheck] = process.argv.slice(2);

  if (!proxyAddress || !role || !addressToCheck) {
    console.log("Usage: node getRoleStatus.cjs <proxy_address> <role_bytes32> <address_to_check>");
    process.exit(1);
  }
  if (!/^0x[0-9a-fA-F]{40}$/.test(proxyAddress)) {
    console.error("❌ <proxy_address> non è un address valido!");
    process.exit(1);
  }
  if (!/^0x[0-9a-fA-F]{64}$/.test(role)) {
    console.error("❌ <role_bytes32> deve essere un hash esadecimale di 32 byte (64 caratteri dopo 0x)!");
    process.exit(1);
  }
  if (!/^0x[0-9a-fA-F]{40}$/.test(addressToCheck)) {
    console.error("❌ <address_to_check> non è un address valido!");
    process.exit(1);
  }

  const contract = new ethers.Contract(proxyAddress, ACCESS_CONTROL_ABI, provider);

  try {
    const hasRole = await contract.hasRole(role, addressToCheck);
    const roleAdmin = await contract.getRoleAdmin(role);

    console.log(`\nRisultato per il contratto: ${proxyAddress}`);
    console.log(`Ruolo: ${role}`);
    console.log(`Address: ${addressToCheck}`);
    console.log("--------------------------------------------");
    console.log(hasRole
      ? "✅ L'address HA il ruolo specificato."
      : "❌ L'address NON ha il ruolo specificato."
    );
    console.log(`L'admin di questo ruolo (bytes32): ${roleAdmin}`);
    if (roleAdmin === "0x0000000000000000000000000000000000000000000000000000000000000000") {
      console.log("Questo è il DEFAULT_ADMIN_ROLE.");
    }
    console.log("--------------------------------------------\n");
  } catch (e) {
    console.error("❌ Errore nella lettura dei ruoli:", e.message || e);
  }
}

main();
