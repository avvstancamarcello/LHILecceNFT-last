import hardhat from "hardhat";
const { ethers } = hardhat;

const PROXY = process.env.LHI_PROXY_ADDRESS || "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";

const ERC20_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address,address) view returns (uint256)"
];

async function safeCall(contract, fn, args=[]) {
  try {
    const res = await contract[fn](...args);
    const out = typeof res === 'string' ? res : (res.toString ? res.toString() : res);
    console.log(`${fn}(${args.map(a=>a.toString()).join(',')}) =>`, out);
  } catch (e) {
    console.log(`${fn}(${args.map(a=>a.toString()).join(',')}) => REVERT (${(e && e.message) ? e.message.split('\n')[0] : 'unknown'})`);
  }
}

async function main(){
  console.log("Proxy:", PROXY);
  const provider = ethers.provider;
  const c = new ethers.Contract(PROXY, ERC20_ABI, provider);
  await safeCall(c, 'name');
  await safeCall(c, 'symbol');
  await safeCall(c, 'decimals');
  await safeCall(c, 'totalSupply');
  // Optional: zero balance/allowance probes
  const zero = '0x0000000000000000000000000000000000000000';
  await safeCall(c, 'balanceOf', [zero]);
  await safeCall(c, 'allowance', [zero, zero]);
}

main().catch((e)=>{console.error(e);process.exit(1);});
