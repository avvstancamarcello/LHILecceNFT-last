import hardhat from "hardhat";
const { ethers } = hardhat;

const PROXY = process.env.LHI_PROXY_ADDRESS || "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";

const ERC1155_ABI = [
  "function supportsInterface(bytes4) view returns (bool)",
  "function uri(uint256) view returns (string)",
  "function balanceOf(address,uint256) view returns (uint256)",
  "function totalSupply(uint256) view returns (uint256)"
];

async function safeCall(contract, fn, args=[]) {
  try {
    const res = await contract[fn](...args);
    console.log(`${fn}(${args.map(a=>a.toString()).join(',')}) =>`, res.toString ? res.toString() : res);
  } catch (e) {
    console.log(`${fn}(${args.map(a=>a.toString()).join(',')}) => REVERT (${e.message.split('\n')[0]})`);
  }
}

async function main(){
  const c = new ethers.Contract(PROXY, ERC1155_ABI, (await ethers.getSigners())[0]);
  console.log("Proxy:", PROXY);
  await safeCall(c, 'supportsInterface', ['0xd9b67a26']); // ERC1155
  await safeCall(c, 'supportsInterface', ['0x0e89341c']); // ERC1155MetadataURI
  await safeCall(c, 'uri', [0]);
  await safeCall(c, 'totalSupply', [0]);
}

main().catch((e)=>{console.error(e);process.exit(1);});
