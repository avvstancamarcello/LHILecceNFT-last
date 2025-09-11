// scripts/setNameAndSymbol.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
    const name = "LHISA Lecce NFT";
    const symbol = "LHISA";

    console.log(`Inizio il processo per impostare il nome e il simbolo del contratto...`);

    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    const txName = await contract.setName(name);
    await txName.wait();

    const txSymbol = await contract.setSymbol(symbol);
    await txSymbol.wait();

    console.log(`✅ Nome e simbolo impostati con successo.`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
