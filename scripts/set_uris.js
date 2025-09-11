// scripts/set_uris.cjs
const { ethers } = require("hardhat");

async function main() {
    // Indirizzo del tuo contratto proxy
    const contractAddress = "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";
    
    // CID definitivo per i metadati (baseURI)
    const newBaseURI = "ipfs://bafybeia25bydviudkbbiqaj5ea3kisfb3tepzmobtkuq4bw5qjv52cmaxu/";

    console.log("Inizio la configurazione della baseURI...");

    // Otteniamo l'account owner (che ha i permessi)
    // Usiamo il primo account configurato in Hardhat
    const [owner] = await ethers.getSigners();
    
    // Otteniamo l'account pagatore (con i fondi per il gas)
    const sponsorWallet = new ethers.Wallet(process.env.SPONSOR_PRIVATE_KEY, ethers.provider);

    // Colleghiamo lo script al contratto usando il wallet owner
    const LHILecceNFT = await ethers.getContractAt(
        "LHILecceNFT",
        contractAddress,
        owner
    );

    // Chiamata alla funzione setBaseURI
    console.log("Imposto la baseURI...");
    const txBase = await LHILecceNFT.connect(sponsorWallet).setBaseURI(newBaseURI);
    await txBase.wait();
    console.log(`✅ BaseURI impostata. Transaction hash: ${txBase.hash}`);

    // La sezione per setContractURI è stata commentata per ora
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
