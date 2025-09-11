// scripts/deployImplementation.cjs
const { ethers } = require("hardhat");

async function main() {
    const ownerAddress = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";
    const baseURI = "ipfs://bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/";
    const creatorWalletAddress = ownerAddress;
    const contractURI = "ipfs://bafkreiagf2q6q3i4uxm52lirxdjf4jmtxk4de6dorlckya6tj72p7s5obe"; // Aggiunto l'argomento mancante

    console.log("Inizio il deploy della Implementation LHI Lecce NFT...");

    const LHILecceNFT = await ethers.getContractFactory("contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable");
    
    // Deploy senza argomenti
    const contract = await LHILecceNFT.deploy();

    console.log("✅ Implementation deployata con successo! Indirizzo del contratto: ", contract.address);

    // Chiama la funzione initialize() con quattro argomenti
    await contract.initialize(baseURI, ownerAddress, creatorWalletAddress, contractURI);
    
    console.log("✅ Implementation inizializzata con successo!");
    console.log("Owner del contratto: ", ownerAddress);
    console.log("Base URI impostata: ", baseURI);
    console.log("Contract URI impostata: ", contractURI);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
