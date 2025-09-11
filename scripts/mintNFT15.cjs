// scripts/mintNFT15.cjs
const { ethers } = require("hardhat");

async function main() {
    // Indirizzo corretto del contratto proxy token tracker
    const proxyAddress = "0x97c253d8242bb91dfddc410434e74c456590f756";
    const tokenId = 15;
    const quantity = 1;

    console.log(`Inizio il processo di minting di ${quantity} NFT (Token ID: ${tokenId})...`);

    const [signer] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        proxyAddress,
        signer
    );

    // Recupera il prezzo del NFT dal contratto
    const pricePerUnit = await contract.pricesInWei(tokenId);
    const totalCost = pricePerUnit.mul(quantity);

    if (totalCost.eq(0)) {
        console.error(`❌ Errore: Il prezzo del Token ID ${tokenId} non è stato impostato. Assicurati che il prezzo sia maggiore di zero.`);
        return;
    }

    const tx = await contract.mintNFT(tokenId, quantity, {
        value: totalCost
    });

    console.log("Transazione di minting inviata, in attesa di conferma...");
    await tx.wait();

    console.log(`✅ Minting completato! È stato generato un NFT (ID: ${tokenId}).`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
