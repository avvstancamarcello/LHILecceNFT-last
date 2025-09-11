// scripts/setFTMintPrice.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
    const tokenId = 0; // Il Token ID 0 è il tuo Fungible Token
    const priceInPOL = "0.05"; // Imposta il prezzo in POL (es: 0.05)
    const currency = "POL"; // La valuta in cui è espresso il prezzo

    console.log(`Inizio il processo per impostare il prezzo del Token ID ${tokenId}...`);

    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    const priceWei = ethers.utils.parseEther(priceInPOL);
    // Correzione qui: usa il nome di funzione corretto
    const tx = await contract.setTokenPriceEur(priceWei, currency);
    await tx.wait();

    console.log(`✅ Prezzo impostato con successo per il Token ID ${tokenId} a ${priceInPOL} POL.`);
    console.log(`Transazione hash: ${tx.hash}`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
