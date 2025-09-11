// scripts/setAllNFTMintPrices.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x02377434f577ea8A4bb41107D07c52f986B5e03f";
    const tokenIds = [15];
    const currency = "POL";

    console.log(`Inizio il processo per impostare il prezzo di tutti i NFT...`);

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
