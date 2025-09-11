// scripts/mintFT.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
    const amountToMint = 100; // Quantità di FT che vuoi mintare

    console.log(`Inizio il processo di minting di ${amountToMint} FT...`);

    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    // Esegui la funzione mintLHISA() con il valore richiesto
    const tx = await contract.mintLHISA(amountToMint, {
        value: ethers.utils.parseEther("10.0") // Valore in POL per l'acquisto (da modificare in base al prezzo)
    });

    console.log("Transazione di minting inviata, in attesa di conferma...");
    await tx.wait();

    console.log(`✅ Minting completato! Sono stati generati ${amountToMint} token.`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
