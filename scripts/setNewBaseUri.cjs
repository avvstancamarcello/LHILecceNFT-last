// scripts/setBaseURI.cjs
require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
    // Indirizzo corretto del contratto di implementazione
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756"; 
    // Il CID corretto che il contratto Proxy deve utilizzare
    const newBaseURI = "ipfs://bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/"; 

    const [signer] = await ethers.getSigners();
    const contract = await ethers.getContractAt("LHILecceNFTV3Upgradeable", contractAddress, signer);

    console.log("🚀 Imposto la baseURI sul contratto...");
    console.log(`Indirizzo del contratto: ${contractAddress}`);
    console.log(`Nuova baseURI: ${newBaseURI}`);
    console.log(`Esecuzione con account: ${signer.address}`);

    const tx = await contract.setBaseURI(newBaseURI);
    console.log("✅ Transazione inviata. Attendere conferma...");
    console.log(`Hash della transazione: ${tx.hash}`);

    await tx.wait();
    console.log("🎉 baseURI aggiornata con successo!");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
