import hre from "hardhat";

// Reads the EIP-1967 implementation slot from a proxy and prints the address
// Usage:
//   npx hardhat run scripts/readImplementationSlot.js --network polygon
// Optionally set PROXY via env or edit below.

const PROXY = process.env.LHI_PROXY_ADDRESS || "0xF96ab75dEf75945e3E4a62E918468d49DaC97598";
// EIP-1967 implementation slot = bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)
const IMPL_SLOT = "0x360894A13BA1A3210667C828492DB98DCA3E2076CC3735A920A3CA505D382BBC";

async function main() {
  const client = await hre.viem.getPublicClient();
  const raw = await client.getStorageAt({ address: PROXY, slot: IMPL_SLOT });
  if (!raw || raw === "0x") {
    console.log(`[!] Empty storage at slot. Address may not be a standard EIP-1967 proxy: ${PROXY}`);
    return;
  }
  // last 20 bytes are the implementation address
  const implHex = "0x" + raw.slice(-40);
  try {
    const checksum = (await import("ethers")).ethers.getAddress(implHex);
    console.log(`Proxy: ${PROXY}`);
    console.log(`Implementation: ${checksum}`);
  } catch {
    console.log(`Proxy: ${PROXY}`);
    console.log(`Implementation: ${implHex}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
