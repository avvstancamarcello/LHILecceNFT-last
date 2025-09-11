// scripts/deployProxy.cjs
const { ethers, upgrades } = require("hardhat");

async function main() {
    // Argomenti del costruttore del contratto di implementazione
    const baseURI = "ipfs://bafybeiep63gjj7coo5hvhq7dvhmjp6k2mjqnm2a7zqhanvj4spokredtvy/";
    const ownerAddress = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";
    const creatorWalletAddress = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";

    const LHILecceNFT = await ethers.getContractFactory("LHILecceNFTV3Upgradeable");

    console.log("🚀 Deploy del contratto Proxy in corso...");

    const name = "LHILecceNFT";
    const symbol = "LHISA";
    const contractURI = "ipfs://bafkreiagf2q6q3i4uxm52lirxdjf4jmtxk4de6dorlckya6tj72p7s5obe";

    const proxy = await upgrades.deployProxy(LHILecceNFT, [baseURI, name, symbol, contractURI], {
        kind: "uups"
    });
    await proxy.deployed();

    console.log("✅ Contratto Proxy deployato all'indirizzo:", proxy.address);
    console.log("🎉 Il tuo contratto è ora aggiornabile e funzionante!");
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
