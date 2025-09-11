// scripts/setThreeNFTMintPrices.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756"; // === INDIRIZZO CORRETTO ===
    const tokenIds = [85, 90, 95, 100];
    const currency = "POL";

    console.log(`Inizio il processo per impostare il prezzo di ${tokenIds.length} NFT...`);

    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    for (const tokenId of tokenIds) {
        const priceInPOL = `${tokenId}.0`;
        const priceWei = ethers.utils.parseEther(priceInPOL);
        const tx = await contract.setMintPrice(tokenId, priceWei, currency);
        await tx.wait();
        console.log(`✅ Prezzo impostato con successo per il Token ID ${tokenId} a ${priceInPOL} POL.`);
    }

    console.log(`✅ Impostazione dei prezzi completata per tutti i NFT.`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
