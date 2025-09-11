// scripts/initializeTokenManager.cjs
const { ethers } = require("hardhat");

async function main() {
    const deployedContractAddress = "0x3b30e60EB67082b7359c43799A13ffcE80945bcA";
    
    // Correzione qui: usa la sintassi JavaScript standard
    const usdcAddress = "0x2791bca1f2de4661ed88b8c1014f331faa8f7ed1";
    const usdtAddress = "0xc2132d05d31c914a87c6611c10748b61d9f18a93";
    const daiAddress = "0x8f3cf7ad23cd3cadbd973ab2d1bcf2ac2b65e64f";
    const wethAddress = "0x7ceb23fd6bc0add59e62ac25578270cff1b9f619";

    const [owner] = await ethers.getSigners();
    const tokenManager = await ethers.getContractAt("LHITokenManager", deployedContractAddress, owner);

    console.log("Inizializzo il contratto TokenManager...");
    await tokenManager.initialize(usdcAddress, usdtAddress, daiAddress, wethAddress);
    console.log("✅ TokenManager inizializzato con successo!");
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
