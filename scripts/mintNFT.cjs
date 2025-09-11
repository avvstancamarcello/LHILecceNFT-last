// scripts/mintNFT.cjs
const { ethers } = require("hardhat");

async function main() {
    // === Indirizzo aggiornato del nuovo contratto ===
    const contractAddress = "0x02377434f577ea8A4bb41107D07c52f986B5e03f";
    const tokenId = 5;
    const quantity = 1;

    console.log(`Inizio il processo di minting di ${quantity} NFT (Token ID: ${tokenId})...`);

    const [signer] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        signer
    );

    const price = await contract.mintPriceWei(tokenId);

    if (price.eq(0)) {
        console.error("❌ Errore: Il prezzo del Token ID 5 non è stato impostato. Esegui prima lo script setNFTMintPrice.cjs.");
        return;
    }

    const tx = await contract.mintNFT(tokenId, quantity, {
        value: price
    });

    console.log("Transazione di minting inviata, in attesa di conferma...");
    await tx.wait();

    console.log(`✅ Minting completato! È stato generato un NFT (ID: ${tokenId}).`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
