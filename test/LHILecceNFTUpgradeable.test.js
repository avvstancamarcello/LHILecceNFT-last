
import { expect } from "chai";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;

describe("LHILecceNFTUpgradeable", function () {
  let NFT, nft, owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    nft = await upgrades.deployProxy(NFT, ["https://api.lhi/metadata/{id}.json", "LHI Lecce Token", "LHILECCE", "https://api.lhi/contract.json"], { initializer: "initialize" });
    await nft.deployed();
  });

  it("deve inizializzare correttamente i metadati ERC-20", async function () {
    expect(await nft.name()).to.equal("LHI Lecce Token");
    expect(await nft.symbol()).to.equal("LHILECCE");
    expect(await nft.decimals()).to.equal(18);
  });

  it("mint NFT genera LHI token", async function () {
  await nft.mintWithTokenReward(addr1.address, 1, 2, "0x");
  expect((await nft.balanceOf(addr1.address, 1)).toString()).to.equal("2");
  expect((await nft.balanceOf20(addr1.address)).toString()).to.equal("200"); // 2 NFT -> 200 LHI
  });

  it("burn LHI per NFT", async function () {
  await nft.mint(owner.address, 0, 1000, "0x");
  await nft.transfer(addr1.address, 1000);
  await nft.connect(addr1).burnLHIForNFT(addr1.address, 2);
  expect((await nft.balanceOf(addr1.address, 2)).toString()).to.equal("1");
  expect((await nft.balanceOf20(addr1.address)).toString()).to.equal("0");
  });

  it("transfer ERC-20 LHI token", async function () {
  await nft.mint(owner.address, 0, 500, "0x");
  await nft.transfer(addr1.address, 200);
  expect((await nft.balanceOf20(addr1.address)).toString()).to.equal("200");
  expect((await nft.balanceOf20(owner.address)).toString()).to.equal("300");
  });

  it("approve e transferFrom ERC-20 LHI token", async function () {
  await nft.mint(owner.address, 0, 100, "0x");
  await nft.approve(addr1.address, 50);
  await nft.connect(addr1).transferFrom(owner.address, addr2.address, 50);
  expect((await nft.balanceOf20(addr2.address)).toString()).to.equal("50");
  expect((await nft.balanceOf20(owner.address)).toString()).to.equal("50");
  });
});
