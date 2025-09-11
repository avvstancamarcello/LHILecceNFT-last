// scripts/setWithdrawWallet.cjs
const { ethers } = require("hardhat");

async function main() {
    const contractAddress = "0x97C253D8242bB91dFDDC410434e74c456590f756";
    const newWithdrawWalletAddress = "0x514EFc732Cc787fb19C90d01eDaf5a79d7E2385D";

    console.log(`Inizio il processo per impostare il nuovo indirizzo del wallet di prelievo...`);

    const [owner] = await ethers.getSigners();
    const contract = await ethers.getContractAt(
        "contracts/LHILecceNFT.sol:LHILecceNFTV3Upgradeable",
        contractAddress,
        owner
    );

    const tx = await contract.setWithdrawWallet(newWithdrawWalletAddress);
    await tx.wait();

    console.log(`✅ Indirizzo del wallet di prelievo impostato con successo a: ${newWithdrawWalletAddress}`);
    console.log(`Transazione hash: ${tx.hash}`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
