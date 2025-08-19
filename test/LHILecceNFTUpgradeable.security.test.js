import { expect } from "chai";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;

describe("LHILecceNFTUpgradeable Security Features", function () {
  let NFT, nft, owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    nft = await upgrades.deployProxy(NFT, [
      "https://api.lhi/metadata/{id}.json",
      "LHI Lecce Token",
      "LHILECCE",
      "https://api.lhi/contract.json"
    ], { initializer: "initialize" });
    await nft.deployed();
  });

  it("blocklist: non permette mint a indirizzo bloccato", async function () {
    await nft.setBlocklist(addr1.address, true);
    await expect(
      nft.mint(addr1.address, 1, 1, "0x")
    ).to.be.rejectedWith("Blocked address");
    await nft.setBlocklist(addr1.address, false);
    await nft.mint(addr1.address, 1, 1, "0x");
    expect((await nft.balanceOf(addr1.address, 1)).toString()).to.equal("1");
  });

  it("rate limit: impedisce azioni troppo ravvicinate", async function () {
    await nft.mint(addr1.address, 1, 1, "0x");
    await expect(
      nft.mint(addr1.address, 1, 1, "0x")
    ).to.be.rejectedWith("Rate limit: wait");
  });

  it("rate limit: admin può cambiare il limite", async function () {
    await nft.setRateLimitBlocks(0);
    await nft.mint(addr1.address, 1, 1, "0x");
    await nft.mint(addr1.address, 1, 1, "0x");
    expect((await nft.balanceOf(addr1.address, 1)).toString()).to.equal("2");
  });

  it("solo admin può aggiornare blocklist e rate limit", async function () {
    await expect(
      nft.connect(addr1).setBlocklist(addr2.address, true)
    ).to.be.rejected;
    await expect(
      nft.connect(addr1).setRateLimitBlocks(10)
    ).to.be.rejected;
  });
});
