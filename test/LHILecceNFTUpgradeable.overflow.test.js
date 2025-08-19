import { expect } from "chai";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;
const { BigNumber } = ethers;

describe("LHILecceNFTUpgradeable Overflow/Underflow", function () {
  let NFT, nft, owner, addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    nft = await upgrades.deployProxy(NFT, [
      "https://api.lhi/metadata/{id}.json",
      "LHI Lecce Token",
      "LHILECCE",
      "https://api.lhi/contract.json"
    ], { initializer: "initialize" });
    await nft.deployed();
    // ATTENZIONE: Disabilitiamo temporaneamente il rate limit per i test di overflow/underflow
    // perché questi test richiedono più operazioni nello stesso blocco e non testano la logica anti-bot.
    await nft.setRateLimitBlocks(0);
    // Mint 1000 tokenId 0 (ERC20) to owner
    await nft.mint(owner.address, 0, 1000, "0x");
  });

  it("non permette underflow su burn LHI token (rate limit disabilitato SOLO per questo test)", async function () {
    // Prova a bruciare più token di quanti posseduti
    // Il revert può essere sia ERC1155 che ERC20, accettiamo entrambi
    await expect(
      nft.burn(owner.address, 0, 2000)
    ).to.be.rejectedWith(/(ERC20: transfer amount exceeds balance|ERC1155: burn amount exceeds totalSupply)/);
  });

  it("non permette overflow su mint LHI token (rate limit disabilitato SOLO per questo test)", async function () {
    // Solidity 0.8+ previene overflow, ma testiamo un mint molto grande
    // Il revert può essere per overflow uint256 o ERC1155
    const max = BigNumber.from("0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff");
    await expect(
      nft.mint(owner.address, 0, max, "0x")
    ).to.be.rejected;
  });

  it("non permette underflow su transfer LHI token (rate limit disabilitato SOLO per questo test)", async function () {
    // Prova a trasferire più token di quanti posseduti
    await expect(
      nft.transfer(addr1.address, 2000)
    ).to.be.rejectedWith("ERC20: transfer amount exceeds balance");
  });
});
