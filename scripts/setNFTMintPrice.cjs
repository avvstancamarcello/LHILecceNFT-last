// scripts/setNFTMintPrice.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x02377434f577ea8A4bb41107D07c52f986B5e03f"; // NUOVO INDIRIZZO DEL CONTRATTO
    const tokenId = 5; // Token ID del tuo primo NFT
    const priceInPOL = "5.0"; // Prezzo del NFT in POL
    const currency = "POL";

    console.log(`Inizio il processo per impostare il prezzo del Token ID ${tokenId}...`);

    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    const priceWei = ethers.utils.parseEther(priceInPOL);
    const tx = await contract.setMintPrice(tokenId, priceWei, currency);
    await tx.wait();

    console.log(`✅ Prezzo impostato con successo per il Token ID ${tokenId} a ${priceInPOL} POL.`);
    console.log(`Transazione hash: ${tx.hash}`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
