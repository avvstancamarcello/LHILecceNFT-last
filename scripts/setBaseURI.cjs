// scripts/setBaseURI.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756"; // Indirizzo del contratto
    const newBaseURI = "ipfs://bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/"; // CID corretto

    console.log(`Inizio il processo per impostare la baseURI...`);

    // Ottiene il wallet dell'owner dal file .env
    const [owner] = await ethers.getSigners();
    
    // Connette lo script al contratto
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    // Chiama la funzione setBaseURI() con i privilegi dell'owner
    const tx = await contract.setBaseURI(newBaseURI);
    await tx.wait();

    console.log(`✅ BaseURI impostata con successo: ${newBaseURI}`);
    console.log(`Transazione hash: ${tx.hash}`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
