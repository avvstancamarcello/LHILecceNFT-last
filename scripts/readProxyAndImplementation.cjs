// scripts/readProxyAndImplementation.cjs
const { ethers, upgrades } = require("hardhat");

async function main() {
    const provider = ethers.provider;
    const deployer = (await ethers.getSigners())[0];
    console.log("Scanner avviato con account:", deployer.address);

    // 🔹 Slot standard EIP-1967 dove è memorizzato l’implementation
    const IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc";

    // Lista di proxy noti: qui puoi aggiungere manualmente quelli che vuoi controllare
    const proxies = [
        "0xcAD9C4EfBa776f9F55A71d442EC024BBB5DD2b1c",
        "0x551dc47D28EEAF028235A52C01e1aAbb3d7e14E1",
        "0xF96ab75dEf75945e3E4a62E918468d49DaC97598",
        "0x3747883B57925011Ba615414caE2f1B572E4D0d1",
    ];

    for (const proxy of proxies) {
        try {
            const impl = await provider.getStorageAt(proxy, IMPLEMENTATION_SLOT);
            const implAddress = ethers.utils.getAddress("0x" + impl.slice(26));
            console.log(`🔎 Proxy: ${proxy}`);
            console.log(`    → Implementation: ${implAddress}`);
        } catch (err) {
            console.error(`Errore nel leggere il proxy ${proxy}:`, err.message);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
