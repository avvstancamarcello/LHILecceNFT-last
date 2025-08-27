import { expect } from "chai";
import pkg from "hardhat";
const { ethers, upgrades } = pkg;

describe("LHILecceNFTUpgradeable - Approval crossover ed eventi ERC20", function () {
  let NFT, nft, owner, operator, recipient;

  beforeEach(async function () {
    [owner, operator, recipient] = await ethers.getSigners();
    NFT = await ethers.getContractFactory("LHILecceNFTUpgradeable");
    nft = await upgrades.deployProxy(
      NFT,
      [
        "https://api.lhi/metadata/{id}.json",
        "LHI Lecce Token",
        "LHILECCE",
        "https://api.lhi/contract.json",
      ],
      { initializer: "initialize" }
    );
    await nft.deployed();
    // Mint LHI (id 0) per test
    await nft.mint(owner.address, 0, 500, "0x");
  });

  it("setApprovalForAll NON sostituisce allowance ERC20 (transferFrom senza allowance fallisce)", async function () {
    // Abilita operator come approvato per ERC1155
    await nft.setApprovalForAll(operator.address, true);
    expect(await nft.isApprovedForAll(owner.address, operator.address)).to.equal(true);

    // Senza allowance ERC20, transferFrom deve fallire
    await expect(
      nft.connect(operator).transferFrom(owner.address, recipient.address, 10)
    ).to.be.rejectedWith("ERC20: insufficient allowance");

    // Con allowance, funziona anche senza toccare setApprovalForAll
    await nft.approve(operator.address, 10);
    await nft.connect(operator).transferFrom(owner.address, recipient.address, 10);
    expect((await nft.balanceOf20(recipient.address)).toString()).to.equal("10");
  });

  it("approve ERC20 NON abilita setApprovalForAll (niente effetto crossover)", async function () {
    await nft.approve(operator.address, 25);
    expect(await nft.isApprovedForAll(owner.address, operator.address)).to.equal(false);
  });

  it("transfer emette evento ERC20 Transfer coerente", async function () {
    await expect(nft.transfer(recipient.address, 30))
      .to.emit(nft, "Transfer")
      .withArgs(owner.address, recipient.address, 30);
    expect((await nft.balanceOf20(recipient.address)).toString()).to.equal("30");
    expect((await nft.balanceOf20(owner.address)).toString()).to.equal("470");
  });

  it("approve emette evento Approval coerente", async function () {
    await expect(nft.approve(operator.address, 40))
      .to.emit(nft, "Approval")
      .withArgs(owner.address, operator.address, 40);
    expect((await nft.allowance(owner.address, operator.address)).toString()).to.equal("40");
  });

  it("transferFrom emette eventi Approval (nuova allowance) e Transfer coerenti", async function () {
    await nft.approve(operator.address, 50);
    await expect(nft.connect(operator).transferFrom(owner.address, recipient.address, 20))
      .to.emit(nft, "Approval")
      .withArgs(owner.address, operator.address, 30)
      .and.to.emit(nft, "Transfer")
      .withArgs(owner.address, recipient.address, 20);
    expect((await nft.allowance(owner.address, operator.address)).toString()).to.equal("30");
    expect((await nft.balanceOf20(recipient.address)).toString()).to.equal("20");
  });
});
