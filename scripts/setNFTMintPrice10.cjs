// scripts/setNFTMintPrice10.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x02377434f577ea8A4bb41107D07c52f986B5e03f"; // Indirizzo del contratto appena deployato
    const tokenId = 10; 
    const priceInPOL = "10.0"; 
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
