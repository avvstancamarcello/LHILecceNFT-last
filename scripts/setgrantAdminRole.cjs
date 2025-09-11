// scripts/grantAdminRole.cjs
const { ethers } = require("hardhat");

async function main() {
    // L'indirizzo del contratto del proxy che gestisce i ruoli
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
    // L'indirizzo del wallet a cui assegnare il ruolo di amministratore
    const newAdminAddress = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";

    // Il ruolo 'DEFAULT_ADMIN_ROLE' in formato bytes32
    const defaultAdminRole = ethers.utils.id("DEFAULT_ADMIN_ROLE");

    console.log(`Inizio adesso il processo per assegnare il ruolo di amministratore a ${newAdminAddress}...`);

    // Connette lo script al contratto usando il wallet dell'owner dal file .env
    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    // Concede il ruolo di amministratore al nuovo indirizzo
    const tx = await contract.grantRole(defaultAdminRole, newAdminAddress);
    await tx.wait();

    console.log(`✅ Ruolo 'DEFAULT_ADMIN_ROLE' assegnato con successo a: ${newAdminAddress}`);
    console.log(`Transazione hash: ${tx.hash}`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
