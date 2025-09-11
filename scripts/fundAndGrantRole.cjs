// scripts/fundAndGrantRole.cjs
const { ethers } = require("hardhat");

async function main() {
    // Indirizzo del tuo contratto proxy
    const contractAddress = "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";
    
    // Indirizzo del tuo owner wallet (che ha i permessi)
    const ownerWalletAddress = "0x83114bA5262CD62AF6E7d619035d20bfaF33Eaa5";
    
    // Otteniamo il wallet sponsor (con i fondi)
    const sponsorWallet = new ethers.Wallet(process.env.SPONSOR_PRIVATE_KEY, ethers.provider);

    // --- Passo 1: Trasferimento di fondi dal wallet sponsor al wallet owner ---
    console.log("Inizio il trasferimento di 1 POL al wallet owner...");
    const fundingTx = await sponsorWallet.sendTransaction({
        to: ownerWalletAddress,
        value: ethers.utils.parseEther("1.0"), // Trasferisce 1 POL
        // Ho aggiunto il gas price manuale per superare l'errore della rete
        gasPrice: ethers.utils.parseUnits("30", "gwei"),
        gasLimit: 30000 // Aggiunto per maggiore sicurezza
    });
    console.log(`Transazione di finanziamento inviata. Hash: ${fundingTx.hash}`);
    
    console.log("In attesa di conferma del trasferimento...");
    await fundingTx.wait();
    console.log("✅ Trasferimento completato con successo!");

    // --- Passo 2: Attesa di 15 secondi per sicurezza ---
    console.log("Attesa di 15 secondi per garantire la conferma del blocco e prevenire l'automatismo...");
    await new Promise(resolve => setTimeout(resolve, 15000));
    console.log("✅ Attesa terminata.");

    // --- Passo 3: Esecuzione dello script grantAdminRole ---
    console.log("Eseguo la funzione grantRole...");

    // Colleghiamo lo script al contratto usando l'owner wallet
    const owner = new ethers.Wallet(process.env.POLYGON_PRIVATE_KEY, ethers.provider);
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFTV3Upgradeable.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    const DEFAULT_ADMIN_ROLE = "0x0000000000000000000000000000000000000000000000000000000000000000";
    console.log("Concessione del ruolo di admin a:", ownerWalletAddress);
    
    // Anche questa transazione deve avere un gas price adeguato
    const grantRoleTx = await contract.grantRole(DEFAULT_ADMIN_ROLE, ownerWalletAddress, {
        gasPrice: ethers.utils.parseUnits("30", "gwei")
    });
    
    console.log("Transazione di grantRole inviata, in attesa di conferme...");
    await grantRoleTx.wait();
    
    console.log("✅ Ruolo di admin concesso con successo!");
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
