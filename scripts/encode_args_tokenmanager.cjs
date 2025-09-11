// scripts/encode_args_tokenmanager.cjs
const { ethers } = require("hardhat");

async function main() {
    // Indirizzi dei token in formato all-lowercase
    const usdcAddress = "0x2791bca1f2de4661ed88b8c1014f331faa8f7ed1"; 
    const usdtAddress = "0xc2132d05d31c914a87c6611c10748b61d9f18a93"; 
    const daiAddress = "0x8f3cf7ad23cd3cadbd973ab2d1bcf2ac2b65e64f"; 
    const wethAddress = "0x7ceb23fd6bc0add59e62ac25578270cff1b9f619"; 

    // Il tuo contratto TokenManager ha un'operazione di initialize() che prende questi 4 argomenti
    const encodedArgs = ethers.utils.defaultAbiCoder.encode(
        ['address', 'address', 'address', 'address'],
        [usdcAddress, usdtAddress, daiAddress, wethAddress]
    );

    console.log("Constructor Arguments ABI Encoded:");
    console.log(encodedArgs);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
